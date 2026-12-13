// Une matière, et tout ce qui s'y rattache : cours, devoirs, fiches, moyenne, sites.
import { h, fill, icon, erreur, pluriel, vide } from '../core/dom.js';
import { monter, entete, tuilesLabos, vitrine } from '../core/shell.js';
import { api } from '../core/api.js';
import { prefs } from '../core/prefs.js';
import { ouvrirAgenda } from '../core/agenda.js';
import { couverture, dessin } from '../core/couverture.js';
import { tousLesSites, lienExterne, teinteSite, initiale } from '../core/sites.js';
import { PAYANTS } from '../../data/sites.js';
import { labosDe as tousDe, pourMoi } from '../../data/labos.js';
import { MATIERES, matieresDe, cycleDe } from '../../data/referentiel.js';
import { aRevoir, moyenne } from '../logic/revision.js';
import { aFaire, quand, devinerMatiere } from '../logic/agenda.js';

const { main, user } = await monter('matieres');
const labosDe = (m) => pourMoi(tousDe(m), cycleDe(user?.annee), prefs.niveauSeul);
const id = new URLSearchParams(location.search).get('m');
const m = MATIERES.find((x) => x.id === id);
const zone = h('div', {});
const lire = async (k) => { try { return (await api.get(`/store/${k}`)).data || {}; } catch { return {}; } };
const fr = (v) => v.toLocaleString('fr-FR', { maximumFractionDigits: 2 });

async function tout() {
  const [{ courses }, fiches, notes, agenda, sites] = await Promise.all([api.get('/courses'), lire('fiches'), lire('moyenne'), ouvrirAgenda(user).then((r) => r.data), lire('sites')]);
  const de = (x) => {
    const paquets = (fiches.paquets || []).filter((p) => (p.matiere || 'autre') === x);
    const cartes = paquets.flatMap((p) => (p.cartes || []).filter((k) => k.q?.trim() && k.r?.trim()));
    const n = (notes.matieres || []).find((k) => devinerMatiere(k.nom) === x);
    return { cours: courses.filter((c) => c.matiere === x), paquets, cartes, dues: aRevoir(cartes).length, moy: n ? moyenne(n.notes) : null, devoirs: aFaire((agenda.devoirs || []).filter((d) => d.matiere === x)) };
  };
  return { de, perso: sites.perso || [], fav: sites.fav || [] };
}

async function index() {
  main.append(entete('Matières', 'Une matière, et tout ce qui va avec : cours, devoirs, fiches, notes et sites.', h('a', { class: 'btn', href: '/parametres#scolarite' }, icon('cog'), 'Choisir mes matières')), zone);
  const { de } = await tout();
  const l = matieresDe(user, prefs.matieres);
  const reste = MATIERES.filter((x) => !l.includes(x) && de(x.id).cours.length + de(x.id).devoirs.length + de(x.id).paquets.length);
  l.push(...reste);
  fill(zone, h('div', { class: 'cours-grille' }, l.map((x) => {
    const d = de(x.id);
    const t = [d.cours.length ? pluriel(d.cours.length, 'cours', 'cours') : null, d.devoirs.length ? pluriel(d.devoirs.length, 'devoir') : null, d.dues ? `${pluriel(d.dues, 'fiche')} à revoir` : null].filter(Boolean);
    return h('a', { class: 'livre', href: `/matieres?m=${x.id}` }, couverture(x.id, 'matiere'), h('strong', {}, x.nom), h('span', {}, t.length ? t.join(', ') : 'Rien pour l’instant'));
  })));
}

async function hub() {
  document.title = `${m.nom} · Internate`;
  main.append(h('a', { class: 'retour', href: '/matieres' }, icon('left'), 'Toutes les matières'), h('header', { class: `banniere aplat t-${m.teinte}` }, dessin(m.id, 'matiere'), h('h1', {}, m.nom),
    h('form', { class: 'champ-geant', role: 'search', action: '/sites', onsubmit: (e) => { e.preventDefault(); const q = e.target.q.value.trim(); if (q) location.href = `/sites?q=${encodeURIComponent(q)}&matiere=${m.id}`; } }, icon('search'), h('input', { name: 'q', type: 'search', placeholder: 'Chercher une notion', 'aria-label': `Chercher une notion en ${m.nom}`, maxlength: 100, autocomplete: 'off' }), h('button', { class: 'btn plein', 'aria-label': 'Chercher' }, icon('right')))), zone);
  const t = await tout();
  const d = t.de(m.id);
  const sites = tousLesSites(t.perso).filter((s) => (!prefs.gratuit || !PAYANTS.has(s.id)) && s.mats.includes(m.id) || (t.fav.includes(s.id) && !s.mats.length && s.cat !== 'lycee' && s.cat !== 'sup'));
  const tuile = (href, ic, n, txt, cls = '') => h('a', { class: `tuile resume ${cls}`, href }, icon(ic), h('b', { class: 'grand num' }, n), h('p', {}, txt));
  const sec = (titre, lien, corps) => h('section', { class: 'section' }, h('div', { class: 'section-tete' }, h('h2', {}, titre), lien), corps);
  const bon = d.moy !== null && d.moy >= prefs.objectifMoyenne;
  fill(zone, h('div', { class: 'resumes' }, tuile('/outils/moyenne', 'chart', d.moy === null ? '–' : fr(d.moy), d.moy === null ? 'Ajoute tes notes' : bon ? 'de moyenne, objectif tenu' : `de moyenne, objectif ${fr(prefs.objectifMoyenne)}`, bon ? 'aplat t-vert' : ''), tuile('/outils/fiches', 'layers', d.dues, d.cartes.length ? `${d.dues > 1 ? 'fiches' : 'fiche'} à revoir` : 'Pas encore de fiche', d.dues ? 'aplat t-rose' : ''), tuile('/agenda', 'check', d.devoirs.length, d.devoirs.length ? `à faire, le prochain ${quand(d.devoirs[0].date)}` : 'Rien à rendre', d.devoirs.length ? 'aplat t-jaune' : '')),
    d.devoirs.length ? sec('À faire', h('a', { class: 'lien', href: '/agenda' }, 'Ouvrir l’agenda'), h('ul', { class: 'taches' }, d.devoirs.slice(0, 5).map((x) => h('li', { class: `tache t-${m.teinte}` }, h('a', { class: 'tache-txt', href: '/agenda' }, h('strong', {}, x.titre), h('span', {}, quand(x.date))))))) : null,
    labosDe(m.id).length ? sec('Outils', h('a', { class: 'lien', href: '/outils' }, 'Tous les outils'), [vitrine(labosDe(m.id).filter((o) => o.grand), m.id), tuilesLabos(labosDe(m.id).filter((o) => !o.grand), m.id)]) : null,
    sec('Cours', d.cours.length ? h('a', { class: 'lien', href: `/cours?matiere=${m.id}` }, 'Tous') : null, d.cours.length ? h('div', { class: 'etagere' }, d.cours.slice(0, 8).map((c) => h('a', { class: 'livre', href: `/cours?id=${c.id}` }, couverture(c.matiere, c.id), h('strong', {}, c.title), h('span', {}, c.author.id === user.id ? 'par toi' : `par ${c.author.prenom}`)))) : vide('book', 'Aucun cours ici', 'Ajoute le premier, ta classe te remerciera.', h('a', { class: 'btn plein', href: '/cours?nouveau' }, icon('plus'), 'Ajouter un cours'))),
    d.paquets.length ? sec('Fiches', h('a', { class: 'lien', href: '/outils/fiches' }, 'Réviser'), h('div', { class: 'etagere' }, d.paquets.map((p) => h('a', { class: `classe aplat t-${m.teinte}`, href: '/outils/fiches', style: 'min-height:130px' }, h('h3', {}, p.nom || 'Sans nom'), h('div', { class: 'infos' }, pluriel((p.cartes || []).length, 'carte')))))) : null,
    sites.length ? sec('Les bons sites', h('a', { class: 'lien', href: `/sites?matiere=${m.id}` }, 'Tous les sites'), h('ul', { class: 'sites' }, sites.map((s) => h('li', { class: `site t-${teinteSite(s)}` }, lienExterne(s.url, {}, initiale(s), h('span', {}, h('strong', {}, s.nom), h('span', {}, s.desc))))))) : null);
}
try { await (m ? hub() : index()); } catch (e) { erreur(e); }
