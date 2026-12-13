// Un outil de matière : /labo?o=<outil>&m=<matière>.
import '../../css/outils.css';
import '../../css/labos.css';
import '../../css/studios.css';
import { h, icon, fill, vide } from '../core/dom.js';
import { monter } from '../core/shell.js';
import { api } from '../core/api.js';
import { ouvrir } from '../core/store.js';
import { LABOS, labosDe, cyclesDe, pourMoi, lienLabo } from '../../data/labos.js';
import { prefs } from '../core/prefs.js';
import { MATIERES, matiere, cycleDe, CYCLES } from '../../data/referentiel.js';

const MODULES = { maths: () => import('../labos/maths.js'), sciences: () => import('../labos/sciences.js'), nsi: () => import('../labos/nsi.js'), lettres: () => import('../labos/lettres.js'), societe: () => import('../labos/societe.js'), langues: () => import('../labos/langues.js'), vie: () => import('../labos/vie.js'), sup: () => import('../labos/sup.js'), fiches: () => import('../labos/fiches.js'), videos: () => import('../labos/videos.js'), college: () => import('../labos/college.js'), thermo: () => import('../labos/thermo.js'), lot2: () => import('../labos/lot2.js'), lot3: () => import('../labos/lot3.js'), lot4: () => import('../labos/lot4.js'), lot5: () => import('../labos/lot5.js'), coach: () => import('../labos/coach.js') };
const STUDIOS = import.meta.glob('../studios/*.js');
const p = new URLSearchParams(location.search);
const o = LABOS.find((x) => x.id === p.get('o'));
if (!o) location.replace('/outils');
else {
  const { main, user } = await monter('outils', { invite: true });
  const id = o.mats.includes(p.get('m')) ? p.get('m') : o.mats[0];
  const m = id ? matiere(id) : MATIERES.at(-1);
  const teinte = id ? m.teinte : 'jaune';
  document.title = `${o.nom} · Internate`;
  main.classList.add(`t-${teinte}`, 'labo');
  if (o.grand) main.classList.add('labo-grand');
  const zone = h('div', { class: 'lab-zone' }, h('span', { class: 'tournis' }));
  const retour = user && id ? [`/matieres?m=${id}`, m.nom] : ['/outils', 'Tous les outils'];
  const niveaux = cyclesDe(o).length < 3 ? cyclesDe(o).map((c) => h('span', { class: 'lh-etq' }, CYCLES[c])) : [h('span', { class: 'lh-etq' }, 'Collège, lycée et sup')];
  const tete = h('header', { class: `labo-hero aplat t-${teinte}` },
    h('div', { class: 'lh-haut' }, h('a', { class: 'lh-retour', href: retour[0] }, icon('left'), retour[1]), h('div', { class: 'lh-etqs' }, id ? h('span', { class: 'lh-etq fort' }, m.nom) : h('span', { class: 'lh-etq fort' }, 'Toutes les matières'), niveaux, o.grand ? h('span', { class: 'lh-etq' }, '3D') : null)),
    h('div', { class: 'lh-corps' }, h('span', { class: 'lh-pic' }, icon(o.icon)), h('div', { class: 'entete' }, h('h1', {}, o.nom), h('p', {}, o.bref))),
    h('span', { class: 'lh-deco', 'aria-hidden': 'true' }, icon(o.icon)));
  main.append(tete, zone);
  try {
    const [mod, st] = await Promise.all([o.grand ? STUDIOS[`../studios/${o.fichier}.js`]() : MODULES[o.module](), ouvrir('labo', user, {})]);
    const d = st.data && typeof st.data === 'object' && !Array.isArray(st.data) ? st.data : {};
    const memoire = (cle, defaut) => { const v = { ...structuredClone(defaut), ...(d[cle] || {}) }; return { v, ecrire() { d[cle] = v; st.save(d); } }; };
    fill(zone);
    await (o.grand ? mod.default : mod[o.id])(zone, { user, m, memoire });
    import('../labos/cadre.js').then((c) => c.encadrer(zone, o, { user, m, memoire, voisins: id ? labosDe(id) : [] })).catch(console.error);
    if (user) api.post('/xp', { action: 'outil', ref: o.id }).catch(() => {});
  } catch (e) {
    console.error(e);
    fill(zone, vide('warn', 'Cet outil n’a pas pu s’ouvrir', 'Recharge la page. Si ça continue, redémarre Internate.', h('button', { class: 'btn plein', type: 'button', onclick: () => location.reload() }, 'Recharger')));
  }
  const tous = pourMoi(id ? labosDe(id) : LABOS.filter((x) => !x.mats.length), cycleDe(user?.annee), prefs.niveauSeul).filter((x) => x !== o);
  // Les voisins : d'abord ceux du même module, puis les grands outils, jamais plus de 10.
  const autres = [...tous.filter((x) => x.module === o.module), ...tous.filter((x) => x.grand), ...tous].filter((x, i, l) => l.indexOf(x) === i).slice(0, 10);
  if (autres.length) {
    main.append(h('section', { class: 'section lab-voisins-sec' }, h('div', { class: 'section-tete' }, h('h2', {}, id ? `Aussi en ${m.court}` : 'D’autres outils'), h('a', { class: 'lien', href: id ? `/outils#${id}` : '/outils' }, `Les ${tous.length + 1} outils`)),
      h('div', { class: 'lab-voisins' }, autres.map((x) => h('a', { class: `lv t-${id ? teinte : x.mats[0] ? matiere(x.mats[0]).teinte : 'jaune'}`, href: lienLabo(x, id) },
        x.grand ? h('img', { src: `/vitrine/${x.id}.webp`, alt: '', loading: 'lazy', decoding: 'async' }) : h('span', { class: 'lv-pic' }, icon(x.icon)),
        h('strong', {}, x.nom), h('small', {}, x.bref))))));
  }
}
