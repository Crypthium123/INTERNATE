// Le Coach : la séance de révision du jour, composée à partir de tout ce que tu as travaillé.
import { h, fill, icon, choix, btn, carte, nb, pris, serie, toile, trait, ecrit, resultat, champ, saisie, curseur, toast } from './kit.js';
import { EXERCICES } from './exercices.js';
import { guides } from './cadre.js';
import { LABOS, pourMoi, lienLabo } from '../../data/labos.js';
import { matieresDe, matiere, cycleDe } from '../../data/referentiel.js';
import { prefs } from '../core/prefs.js';
import { memoireCoach, enregistrer } from '../core/coach.js';
import * as C from '../logic/coach.js';

const JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
const quand = (t, maintenant) => {
  const j = (t - maintenant) / C.JOUR;
  if (j <= 0) return 'à revoir maintenant';
  if (j < 1) return 'à revoir aujourd’hui';
  if (j < 2) return 'à revoir demain';
  if (j < 7) return `à revoir ${JOURS[new Date(t).getDay()]}`;
  return `solide encore ${Math.round(j)} jours`;
};
const couleur = (m) => (m >= 80 ? '#3ecf7f' : m >= 55 ? '#ffd43b' : m >= 30 ? '#f3a33a' : '#ff6b5e');

export async function coach(zone, ctx) {
  const { user } = ctx;
  const [st, G] = await Promise.all([memoireCoach(user), guides()]);
  const lireEtat = () => (st.data && typeof st.data === 'object' && !Array.isArray(st.data) ? { ...C.vierge(), ...st.data } : C.vierge());
  const ecrire = (e) => st.save(e);

  // Les outils qui ont des questions, dans tes matières et ton niveau.
  const miennes = matieresDe(user, prefs.matieres).map((m) => m.id);
  const questionsDe = (id, mat) => [...(G[id]?.questions || []), ...(G[`${id}:${mat}`]?.questions || [])];
  const aDesQuestions = (o) => (EXERCICES[o.id]?.length || 0) > 0 || questionsDe(o.id).length >= 3;
  const cycle = cycleDe(user?.annee);
  const tous = pourMoi(LABOS.filter((o) => o.id !== 'coach' && aDesQuestions(o)), cycle, true);
  const matDe = (o) => o.mats.find((m) => miennes.includes(m)) || o.mats[0] || 'autre';
  const candidats = (filtre) => tous.filter((o) => !o.mats.length || o.mats.some((m) => miennes.includes(m))).map((o) => ({ id: o.id, mat: matDe(o), o })).filter((c) => !filtre || c.mat === filtre || c.o.mats.includes(filtre));
  const parId = new Map(tous.map((o) => [o.id, o]));

  /** Une question tirée d'un outil, étiquetée et reliée au Coach. */
  function question(id, mat) {
    const o = parId.get(id);
    const gens = EXERCICES[id] || [];
    const qs = questionsDe(id, mat);
    let g;
    for (let i = 0; i < 6 && !g; i++) { try { g = gens.length && (!qs.length || Math.random() < 0.6) ? pris(gens)() : pris(qs); } catch (e) { console.warn(id, e); } }
    if (!g) return null;
    return { ...g, visuel: h('p', { class: 'co-tag' }, icon(o.icon), `${o.nom} · ${matiere(mat).court}`), juge: (j) => enregistrer(user, id, mat, j) };
  }

  let filtre = '';
  let nQ = 10;
  const haut = h('div', {});
  const bas = h('div', {});

  function accueil() {
    const t = Date.now();
    const e = lireEtat();
    const fait = e.jours[C.cleJour(t)]?.q || 0;
    const obj = C.objectifDuJour(e, t);
    const serieJ = C.serieJours(e, t);
    const urg = C.aRevoir(e, t).filter((x) => parId.has(x.id));
    const nb0 = Object.keys(e.outils).length;
    const pct = Math.min(100, Math.round((100 * fait) / obj));
    const mats = [...new Set(candidats().map((c) => c.mat))];
    fill(haut,
      h('section', { class: 'co-hero' },
        h('div', { class: 'co-anneau', style: `--p:${pct}`, role: 'img', 'aria-label': `${fait} questions sur ${obj} aujourd’hui` }, h('b', {}, String(fait)), h('span', {}, `sur ${obj}`)),
        h('div', { class: 'co-texte' },
          h('h2', {}, fait >= obj ? 'Objectif du jour atteint !' : nb0 ? (urg.length ? `${urg.length} ${urg.length > 1 ? 'notions s’effacent' : 'notion s’efface'} de ta mémoire` : 'Ta mémoire est en forme') : 'Ta première séance'),
          h('p', {}, nb0 ? 'Le Coach mélange ce que tu es en train d’oublier, ce qui te fait encore trébucher et un peu de nouveau. Quelques minutes par jour suffisent.' : 'Réponds à quelques questions : le Coach apprend ce que tu sais et te prépare, chaque jour, la séance qui te fera le plus progresser.'),
          h('div', { class: 'rang' }, choix([['5', '5 questions'], ['10', '10'], ['20', '20']], String(nQ), (v) => { nQ = Number(v); }, 'Longueur'),
            mats.length > 1 ? h('select', { class: 'saisie co-filtre', 'aria-label': 'Matière', onchange: (ev) => { filtre = ev.target.value; } }, h('option', { value: '' }, 'Toutes mes matières'), mats.map((m) => h('option', { value: m, selected: m === filtre }, matiere(m).nom))) : null),
          h('div', { class: 'rang' }, btn('Lancer ma séance', lancer, 'play', 'plein lg'))),
        h('div', { class: 'co-flamme', title: 'Jours d’affilée' }, icon('flame'), h('b', {}, String(serieJ)), h('span', {}, serieJ > 1 ? 'jours d’affilée' : 'jour d’affilée'))));
    tableauDeBord(e, t);
  }

  function lancer() {
    const t = Date.now();
    const cs = candidats(filtre);
    if (!cs.length) { toast('Aucun outil avec des questions dans cette matière pour ton niveau.'); return; }
    const ids = C.composer(lireEtat(), cs, nQ, t);
    const qs = [];
    const vus = new Set();
    for (const id of ids) {
      const mat = cs.find((c) => c.id === id)?.mat || 'autre';
      let g = null;
      for (let k = 0; k < 5; k++) { const x = question(id, mat); if (x && !vus.has(String(x.q))) { g = x; break; } }
      if (g) { vus.add(String(g.q)); qs.push(g); }
    }
    if (!qs.length) { toast('Pas de question disponible pour le moment.'); return; }
    fill(bas);
    const z = h('div', { class: 'carte co-seance' });
    fill(haut, h('div', { class: 'rang', style: 'margin-bottom:14px' }, btn('Arrêter la séance', () => { accueil(); }, 'left')), z);
    serie(z, qs, { fin: () => { setTimeout(() => { const e = lireEtat(); const n = e.jours[C.cleJour(Date.now())]?.q || 0; if (n >= C.objectifDuJour(e, Date.now())) toast('Objectif du jour atteint, bravo !', 'ok'); }, 300); return false; }, rejouer: accueil });
    z.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function tableauDeBord(e, t) {
    const L = Object.entries(e.outils).filter(([id]) => parId.has(id)).map(([id, o]) => ({ id, o, m: C.maitrise(o, t), ech: C.echeance(o) })).sort((a, b) => a.ech - b.ech);
    const prev = C.previsions(e, t);
    const pm = C.parMatiere(e, t);
    const total = Object.values(e.jours).reduce((s, j) => s + j.q, 0);
    const bons = Object.values(e.jours).reduce((s, j) => s + j.bons, 0);

    // Calendrier des 12 dernières semaines.
    const cal = h('div', { class: 'co-cal', role: 'img', 'aria-label': 'Tes jours de révision des 12 dernières semaines' });
    const auj = new Date(t);
    const debut = new Date(auj.getFullYear(), auj.getMonth(), auj.getDate() - 83 - ((auj.getDay() + 6) % 7));
    for (let i = 0; i < 84 + ((auj.getDay() + 6) % 7) + 1; i++) {
      const d = new Date(debut.getFullYear(), debut.getMonth(), debut.getDate() + i);
      if (d > auj) break;
      const q = e.jours[C.cleJour(d.getTime())]?.q || 0;
      cal.append(h('i', { style: `--n:${Math.min(1, q / 20)}`, title: `${d.toLocaleDateString('fr-FR')} : ${q} question${q > 1 ? 's' : ''}` }));
    }

    const courbe = toile((x, W, H, c) => {
      const pts = [{ jour: 0, moyenne: L.length ? L.reduce((s, y) => s + C.rappel(y.o, t), 0) / L.length : 0 }, ...prev];
      const X = (j) => 40 + (j / 7) * (W - 60); const Y = (p) => H - 30 - p * (H - 50);
      for (const p of [0, 0.5, 1]) { trait(x, c('trait'), 1, [[40, Y(p)], [W - 20, Y(p)]]); ecrit(x, c('encre3'), `${p * 100} %`, 34, Y(p) + 4, 'right'); }
      trait(x, '#ffd43b', 1.5, [[40, Y(C.SEUIL)], [W - 20, Y(C.SEUIL)]], [5, 5]);
      x.fillStyle = 'rgba(109,141,255,.18)'; x.beginPath(); x.moveTo(X(0), Y(0)); pts.forEach((p) => x.lineTo(X(p.jour), Y(p.moyenne))); x.lineTo(X(7), Y(0)); x.fill();
      trait(x, '#6d8dff', 3, pts.map((p) => [X(p.jour), Y(p.moyenne)]));
      pts.forEach((p) => ecrit(x, c('encre3'), p.jour ? JOURS[new Date(t + p.jour * C.JOUR).getDay()].slice(0, 3) : 'auj.', X(p.jour), H - 10, 'center'));
    }, { hauteur: 200, label: 'Ce que tu retiendras ces 7 prochains jours sans réviser' });

    fill(bas,
      h('div', { class: 'duo trio' },
        resultat('Questions répondues', nb(total), total ? `${Math.round((100 * bons) / total)} % de bonnes réponses` : 'Lance ta première séance', 't-bleu'),
        resultat('Notions suivies', String(L.length), L.length ? `${L.filter((y) => y.m >= 80).length} bien ancrées` : 'Chaque outil travaillé devient une notion', 't-vert'),
        resultat('À revoir cette semaine', String(prev.at(-1)?.n ?? 0), 'Si tu ne révises pas d’ici 7 jours.', 't-orange')),
      L.length ? h('div', { class: 'deux' },
        carte('Ta mémoire dans 7 jours', courbe.el, h('p', { class: 'discret' }, 'Sans révision, on oublie vite : c’est la courbe de l’oubli. Chaque révision au bon moment la rend plus plate. Ligne jaune : le seuil sous lequel le Coach te fait réviser.')),
        carte('Tes matières', h('div', { class: 'co-mats' }, Object.entries(pm).sort((a, b) => a[1].maitrise - b[1].maitrise).map(([m, x]) => h('div', { class: 'co-mat' }, h('span', {}, matiere(m).nom), h('div', { class: 'co-barre' }, h('i', { style: `width:${x.maitrise}%;background:${couleur(x.maitrise)}` })), h('b', {}, `${x.maitrise} %`)))))) : null,
      L.length ? carte('Tes notions, de la plus urgente à la plus solide', h('div', { class: 'co-liste' }, L.map(({ id, o, m, ech }) => { const lab = parId.get(id); return h('a', { class: 'co-notion', href: lienLabo(lab, o.mat) }, h('span', { class: 'co-pic', style: `--c:${couleur(m)}` }, icon(lab.icon)), h('span', { class: 'co-nom' }, h('b', {}, lab.nom), h('small', {}, `${matiere(o.mat).court} · ${quand(ech, t)}`)), h('span', { class: 'co-m', style: `--c:${couleur(m)}` }, `${m} %`)); }))) : null,
      h('div', { class: 'deux' },
        carte('Ta régularité', cal, h('p', { class: 'discret' }, 'Chaque carré est un jour. Plus il est foncé, plus tu as répondu de questions. Mieux vaut 10 minutes chaque jour que 2 heures la veille.')),
        carte('Ton prochain examen', examen(e))),
      carte('Pourquoi ça marche', h('div', { class: 'co-science' },
        [['brain', 'Se tester', 'Chercher la réponse dans sa tête ancre bien plus que relire son cours : c’est l’effet de test.'], ['agenda', 'Espacer', 'Revoir une notion juste avant de l’oublier, à intervalles de plus en plus longs : c’est la répétition espacée.'], ['shuffle', 'Mélanger', 'Alterner les matières et les types d’exercices oblige à choisir la bonne méthode : c’est l’entrelacement.']].map(([ic, t1, d]) => h('div', {}, icon(ic === 'brain' ? 'bulb' : ic), h('b', {}, t1), h('p', {}, d))))),
      Object.keys(e.outils).length ? h('p', { class: 'discret', style: 'margin-top:14px' }, 'Tes données de révision restent dans ton navigateur et sur ton compte Internate.', ' ', h('button', { type: 'button', class: 'lien', onclick: () => { if (confirm('Effacer toute la mémoire du Coach ? Tes séances et ta progression seront perdues.')) { ecrire(C.vierge()); accueil(); toast('Mémoire du Coach effacée.'); } } }, 'Tout effacer')) : null);
  }

  function examen(e) {
    const t = Date.now();
    const val = e.examen ? new Date(e.examen).toISOString().slice(0, 10) : '';
    const date = saisie({ type: 'date', value: val, min: new Date(t).toISOString().slice(0, 10), 'aria-label': 'Date de l’examen' });
    const info = h('div', {});
    const maj = () => {
      const x = lireEtat();
      if (!x.examen) { fill(info, h('p', { class: 'discret' }, 'Indique la date de ton brevet, ton bac, ton partiel ou ton concours : le Coach augmente tes séances à l’approche du jour J.')); return; }
      const j = Math.ceil((x.examen - t) / C.JOUR);
      fill(info, resultat(j > 0 ? `J − ${j}` : j === 0 ? 'C’est aujourd’hui !' : 'Examen passé', `${C.objectifDuJour(x, t)} questions`, j > 30 ? 'par jour : régularité avant tout.' : j > 7 ? 'par jour : on accélère.' : j >= 0 ? 'par jour : dernière ligne droite, dors bien la veille !' : 'Mets à jour la date de ton prochain examen.', j >= 0 && j <= 7 ? 't-rouge' : 't-violet'));
    };
    date.onchange = () => { const x = lireEtat(); const d = date.value ? new Date(`${date.value}T09:00`).getTime() : null; x.examen = Number.isFinite(d) ? d : null; ecrire(x); maj(); accueilHaut(); };
    const obj = curseur('Objectif de base', { min: 5, max: 30, val: e.objectif || 10, unite: 'questions par jour' }, (y) => { const x = lireEtat(); x.objectif = y; ecrire(x); maj(); accueilHaut(); });
    maj();
    return h('div', {}, champ('Date de l’examen', date), obj, info);
  }
  // Met à jour l'en-tête sans reconstruire le bas (pour ne pas perdre la saisie de la date).
  let attente;
  const accueilHaut = () => { clearTimeout(attente); attente = setTimeout(() => { if (!haut.querySelector('.co-seance')) { const b = bas; const garde = [...b.childNodes]; accueil(); fill(b, garde); } }, 250); };

  fill(zone, haut, h('div', { class: 'co-bas' }, bas));
  accueil();
}
