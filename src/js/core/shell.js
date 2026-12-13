// Le cadre commun : barre latérale, recherche, notifications, thème, minuteur.
import '../../css/base.css';
import '../../css/app.css';
import '../../css/plus.css';
import '../../css/ultra.css';

// La lampe des cartes suit la souris ; la barre du haut se marque quand on fait défiler.
const LAMPES = '.tl, .lv, .gr, a.tuile, .mf-carte, .classe';
addEventListener('pointermove', (e) => {
  if (e.pointerType !== 'mouse') return;
  const c = e.target.closest?.(LAMPES);
  if (!c) return;
  const r = c.getBoundingClientRect();
  c.style.setProperty('--mx', `${e.clientX - r.left}px`);
  c.style.setProperty('--my', `${e.clientY - r.top}px`);
}, { passive: true });
let defile = false;
addEventListener('scroll', () => { const d = scrollY > 8; if (d !== defile) { defile = d; document.documentElement.classList.toggle('defile', d); } }, { passive: true });
import { h, fenetre, $, fill, icon, toast, erreur, avatar, nomComplet, ilya, sansAccent, newId } from './dom.js';
import { logo } from './icons.js';
import { api, on, bus, ecouter } from './api.js';
import { prefs, regler, synchroniser } from './prefs.js';
import { aFaire, iso, ajouter } from '../logic/agenda.js';
import { SITES } from '../../data/sites.js';
import * as pomo from './pomodoro.js';
import { OUTILS } from '../../data/outils.js';
import { matiere, MATIERES } from '../../data/referentiel.js';
import { LABOS, lienLabo } from '../../data/labos.js';

const PAGES = [
  { id: 'bord', nom: 'Tableau de bord', href: '/tableau-de-bord', icon: 'home' },
  { id: 'planning', nom: 'Ma journée', href: '/planning', icon: 'journee' },
  { id: 'agenda', nom: 'Agenda', href: '/agenda', icon: 'agenda' },
  { id: 'matieres', nom: 'Matières', href: '/matieres', icon: 'biblio' },
  { id: 'cours', nom: 'Cours', href: '/cours', icon: 'book' },
  { id: 'classes', nom: 'Classes', href: '/classes', icon: 'users' },
  { id: 'sites', nom: 'Sites', href: '/sites', icon: 'sites' },
];

// ── thème ──
export const theme = () => document.documentElement.dataset.theme || 'nuit';
export function boutonTheme() {
  const b = h('button', { class: 'ico', type: 'button' });
  const maj = () => { const j = theme() === 'jour'; fill(b, icon(j ? 'moon' : 'sun')); b.setAttribute('aria-label', j ? 'Passer en mode nuit' : 'Passer en mode jour'); b.title = b.getAttribute('aria-label'); };
  b.onclick = () => regler({ theme: theme() === 'jour' ? 'nuit' : 'jour' });
  addEventListener('theme', maj);
  maj();
  return b;
}

export const marque = (href = '/') => h('a', { class: 'marque', href, 'aria-label': 'Internate, accueil' }, logo(), 'Internate');

/** Page publique simple (aide, contact, mentions…). */
export async function pagePublique() {
  let user = null;
  try { ({ user } = await api.get('/me')); } catch { /* page lisible même sans serveur */ }
  const main = h('main', { id: 'contenu', class: 'public' });
  const tete = h('header', { class: 'public-tete' }, marque(), h('nav', { 'aria-label': 'Compte' }, boutonTheme(), user
    ? h('a', { class: 'btn plein', href: '/tableau-de-bord' }, 'Mon espace')
    : [h('a', { class: 'btn nu', href: '/connexion' }, 'Se connecter')]));
  document.body.append(h('a', { class: 'saut', href: '#contenu' }, 'Aller au contenu'), tete, main, pied());
  return { main, user };
}
export const pied = () => h('footer', { class: 'pied' }, h('div', {}, h('span', {}, 'Internate, fait par des étudiants, pour tous les étudiants.'),
  h('nav', { 'aria-label': 'Pied de page' }, h('a', { href: '/aide' }, 'Aide'), h('a', { href: '/contact' }, 'Contact'), h('a', { href: '/legal' }, 'Conditions et confidentialité'))));

/**
 * Monte le cadre de l'application et renvoie { main, user }.
 * @param page identifiant de la page active
 * @param invite true si la page fonctionne aussi sans compte (les outils)
 */
export async function monter(page, { invite = false } = {}) {
  let user = null;
  try { ({ user } = await api.get('/me')); } catch (e) {
    if (!invite) { panne(e.message); return new Promise(() => {}); }
  }
  if (!user && !invite) { location.replace(`/connexion?suite=${encodeURIComponent(location.pathname + location.search)}`); return new Promise(() => {}); }

  await synchroniser(user);
  const main = h('main', { id: 'contenu', class: 'page', tabindex: '-1' });
  const lien = (p) => h('a', { href: p.href, 'aria-current': p.id === page ? 'page' : null }, icon(p.icon), h('span', { class: 'lib' }, p.nom));
  const nonLus = h('span', { class: 'pastille', hidden: true });
  const lateral = h('aside', { class: 'lateral', id: 'lateral', 'aria-label': 'Navigation' },
    marque(user ? '/tableau-de-bord' : '/'),
    h('nav', { class: 'nav' }, user ? PAGES.map(lien) : [h('a', { href: '/connexion' }, icon('user'), 'Se connecter'), h('a', { href: '/inscription' }, icon('plus'), 'Créer un compte')],
      h('div', { class: 'nav-titre' }, 'Outils'), OUTILS.filter((o) => !user || prefs.outils.includes(o.id) || o.id === page).map((o) => h('a', { class: `t-${o.teinte}`, href: `/outils/${o.id}`, 'aria-current': o.id === page ? 'page' : null }, h('span', { class: 'pic' }, icon(o.icon)), h('span', { class: 'lib' }, o.court))), user && prefs.outils.length < OUTILS.length ? lien({ id: 'outils', nom: 'Tous les outils', href: '/outils', icon: 'tuiles' }) : null),
    h('div', { class: 'lateral-pied' }, h('nav', { class: 'nav', style: 'margin:0' },
      user?.admin || user?.modo ? lien({ id: 'admin', nom: user.admin ? 'Administration' : 'Modération', href: '/admin', icon: 'shield' }) : null, user ? lien({ id: 'parametres', nom: 'Paramètres', href: '/parametres', icon: 'cog' }) : null, lien({ id: 'aide', nom: 'Aide', href: '/aide', icon: 'help' }),
      user ? h('button', { type: 'button', onclick: deconnexion }, icon('logout'), h('span', { class: 'lib' }, 'Se déconnecter')) : null),
    user ? h('a', { class: 'moi', href: '/profil', 'aria-current': page === 'profil' ? 'page' : null }, avatar(user), h('div', {}, h('strong', {}, nomComplet(user)), h('span', { id: 'mon-niveau' }, `Niveau ${user.stats.niveau}`))) : null));

  const menu = (o) => { document.documentElement.classList.toggle('menu-ouvert', o); burger.setAttribute('aria-expanded', o); if (o) $('a', lateral).focus(); };
  const burger = h('button', { class: 'ico burger', type: 'button', 'aria-label': 'Ouvrir le menu', 'aria-controls': 'lateral', 'aria-expanded': 'false', onclick: () => menu(true) }, icon('menu'));
  const voile = h('button', { class: 'voile', type: 'button', tabindex: '-1', 'aria-label': 'Fermer le menu', onclick: () => menu(false) });
  const focusBtn = h('button', { class: 'ico focus-btn', type: 'button', 'aria-label': 'Mode focus', title: 'Mode focus', 'aria-pressed': 'false', onclick: () => modeFocus() }, icon('max'));
  function modeFocus(v = !document.documentElement.classList.contains('focus')) {
    document.documentElement.classList.toggle('focus', v);
    focusBtn.setAttribute('aria-pressed', v);
    fill(focusBtn, icon(v ? 'min' : 'max'));
    if (v) toast('Mode focus : Échap pour en sortir.');
    dispatchEvent(new Event('resize'));
  }
  const cloche = user ? h('button', { class: 'ico', type: 'button', 'aria-label': 'Notifications', 'aria-expanded': 'false', onclick: () => notifs() }, icon('bell'), nonLus) : null;

  document.body.append(h('a', { class: 'saut', href: '#contenu' }, 'Aller au contenu'), lateral, voile,
    h('div', { class: 'cadre' }, h('header', { class: 'barre' }, burger,
      h('button', { class: 'cherche', type: 'button', onclick: () => palette(user) }, icon('search'), h('span', {}, 'Rechercher'), h('kbd', {}, 'Ctrl K')), h('span', { class: 'pousse' }), focusBtn, boutonTheme(), cloche), main));

  if (user) moderation(user, main);

  addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); palette(user); } else if (e.key === 'Escape') {
      if (document.documentElement.classList.contains('menu-ouvert')) { menu(false); burger.focus(); } else if ($('.notifs')) fermerNotifs(); else if (document.documentElement.classList.contains('focus') && !document.querySelector('dialog[open]')) modeFocus(false);
    }
  });

  // ── notifications ──
  const compteur = (n) => { nonLus.hidden = !n; nonLus.textContent = n > 99 ? '99+' : n; cloche?.setAttribute('aria-label', n ? `Notifications, ${n} non lues` : 'Notifications'); };
  function fermerNotifs() { $('.notifs')?.remove(); cloche?.setAttribute('aria-expanded', 'false'); document.removeEventListener('pointerdown', dehors); }
  const dehors = (e) => { if (!e.target.closest('.notifs') && !cloche.contains(e.target)) fermerNotifs(); };
  async function notifs() {
    if ($('.notifs')) { fermerNotifs(); return; }
    const ul = h('ul', {}, h('li', { class: 'rien' }, h('span', { class: 'tournis' })));
    const tout = h('button', { class: 'btn nu sm', type: 'button', onclick: async () => { try { await api.post('/notifications/read'); charger(); } catch (e) { erreur(e); } } }, 'Tout marquer comme lu');
    document.body.append(h('section', { class: 'notifs', 'aria-label': 'Notifications' }, h('header', {}, h('h2', {}, 'Notifications'), tout), ul));
    cloche.setAttribute('aria-expanded', 'true');
    document.addEventListener('pointerdown', dehors);
    const ICONES = { commentaire: 'msg', cours: 'book', classe: 'users', niveau: 'star', signalement: 'flag' };
    async function charger() {
      try {
        const { notifications: l } = await api.get('/notifications');
        tout.hidden = !l.some((n) => !n.read);
        fill(ul, l.length ? l.map((n) => h('li', { class: n.read ? '' : 'neuf' }, h(n.url ? 'a' : 'button', { href: n.url || null, type: n.url ? null : 'button', onclick: async (e) => {
          if (n.read) return;
          if (n.url) { e.preventDefault(); await api.post('/notifications/read', { id: n.id }).catch(() => {}); location.href = n.url; } else { await api.post('/notifications/read', { id: n.id }).catch(() => {}); charger(); }
        } }, icon(ICONES[n.type] || 'bell'), h('div', {}, h('strong', {}, n.title), h('p', {}, n.body), h('time', {}, ilya(n.created)))))) : h('li', { class: 'rien' }, 'Rien de neuf pour l’instant.'));
      } catch (e) { fill(ul, h('li', { class: 'rien' }, e.message)); }
    }
    charger();
  }

  if (user) {
    compteur(user.unread);
    const rafraichir = async () => { try { const r = await api.get('/me'); if (!r.user) { location.replace('/connexion'); return; } Object.assign(user, r.user); compteur(user.unread); const n = $('#mon-niveau'); if (n) n.textContent = `Niveau ${user.stats.niveau}`; bus.dispatchEvent(new CustomEvent('moi', { detail: user })); } catch { /* hors ligne */ } };
    on('notification', rafraichir);
    on('lu', rafraichir);
    on('xp', rafraichir);
    on('quiz', (q) => { if (!location.pathname.startsWith('/quiz')) toast(`${q.prenom} lance un quiz : ${q.titre}`, 'info', { label: 'Rejoindre', fn: () => { location.href = `/quiz?id=${q.id}`; } }); });
    bus.addEventListener('reconnexion', rafraichir);
    ecouter();
    let timer;
    bus.addEventListener('hors-ligne', () => { clearTimeout(timer); timer = setTimeout(() => { if (!$('.hors-ligne')) document.body.append(h('div', { class: 'hors-ligne', role: 'status' }, icon('off'), 'Serveur injoignable, reconnexion…')); }, 1500); });
    bus.addEventListener('en-ligne', () => { clearTimeout(timer); $('.hors-ligne')?.remove(); });
  }

  if (user) rappel(user);

  // ── minuteur ──
  pomo.lancer(user);
  if (page !== 'pomodoro') pomo.abonner(majPomo);
  document.title = document.title || 'Internate';
  return { main, user };
}

/** Une fois par jour : ce qui est à rendre aujourd'hui ou demain. */
function rappel(user) {
  const cle = `internate:${user.id}:rappel`;
  if (!prefs.rappels || localStorage.getItem(cle) === iso()) return;
  let l = [];
  try { l = aFaire(JSON.parse(localStorage.getItem(`internate:${user.id}:agenda`))?.d?.devoirs || []).filter((d) => d.date === iso() || d.date === ajouter(iso(), 1)); } catch { /* rien à rappeler */ }
  if (!l.length) return;
  localStorage.setItem(cle, iso());
  setTimeout(() => toast(l.length === 1 ? `À rendre ${l[0].date === iso() ? 'aujourd’hui' : 'demain'} : ${l[0].titre}` : `${l.length} choses à rendre d’ici demain`, 'info', { label: 'Voir', fn: () => { location.href = '/agenda'; } }), 900);
}

let widget;
function majPomo() {
  const s = pomo.lire();
  if (!pomo.actif(s)) { widget?.remove(); widget = null; return; }
  if (!widget) {
    widget = h('div', { class: 'pomo', role: 'group', 'aria-label': 'Minuteur' }, h('a', { href: '/outils/pomodoro' }, h('i', { class: 'point' }), h('span', { class: 'num' })),
      h('button', { class: 'ico', type: 'button', onclick: () => (pomo.enMarche() ? pomo.pauser() : pomo.demarrer()) }), h('button', { class: 'ico', type: 'button', 'aria-label': 'Arrêter le minuteur', onclick: () => pomo.arreter() }, icon('x')));
    document.body.append(widget);
  }
  widget.classList.toggle('pause', s.phase !== 'travail');
  $('.num', widget).textContent = pomo.horloge(pomo.restant(s));
  const b = $('button', widget);
  const etat = pomo.enMarche(s) ? 'pause' : 'play';
  if (b.dataset.etat !== etat) { b.dataset.etat = etat; fill(b, icon(etat)); b.setAttribute('aria-label', etat === 'pause' ? 'Mettre en pause' : 'Reprendre'); }
}

export async function deconnexion() {
  try { await api.post('/auth/logout'); location.href = '/connexion'; } catch (e) { erreur(e); }
}

export function panne(message) {
  document.body.append(h('div', { class: 'perdu' }, icon('off'), h('h1', { class: 'h1' }, 'Internate est éteint'), h('p', { class: 'discret' }, message), h('button', { class: 'btn plein', type: 'button', onclick: () => location.reload() }, 'Réessayer')));
}

// ── recherche (Ctrl K) ──
async function palette(user) {
  if ($('dialog.palette')) return;
  const input = h('input', { type: 'search', placeholder: 'Un cours, un outil, une page…', 'aria-label': 'Rechercher', role: 'combobox', 'aria-expanded': 'true', 'aria-controls': 'resultats', autocomplete: 'off', spellcheck: 'false' });
  const ul = h('ul', { id: 'resultats', role: 'listbox', 'aria-label': 'Résultats' });
  const d = h('dialog', { class: 'palette', 'aria-label': 'Recherche' }, h('div', { class: 'haut' }, icon('search'), input, h('kbd', {}, 'Échap')), ul);
  let items = [...(user ? [...PAGES.map((p) => ({ ...p, type: 'Page' })), { nom: 'Mon profil', href: '/profil', icon: 'user', type: 'Page' }, { nom: 'Paramètres', mots: 'reglages theme couleur police notifications mot de passe objectif', href: '/parametres', icon: 'cog', type: 'Page' }, ...MATIERES.map((m) => ({ nom: m.nom, href: `/matieres?m=${m.id}`, icon: m.icon, type: 'Matière' }))] : []), ...LABOS.map((l) => ({ nom: l.nom, mots: `${l.bref} ${l.mats.map((x) => matiere(x).nom).join(' ')}`, href: lienLabo(l), icon: l.icon, type: l.mats.length ? matiere(l.mats[0]).court : 'Outil' })), ...OUTILS.map((o) => ({ nom: o.nom, mots: o.desc, href: `/outils/${o.id}`, icon: o.icon, type: 'Outil' })), { nom: 'Aide', href: '/aide', icon: 'help', type: 'Page' }, ...SITES.map((s) => ({ nom: s.nom, mots: s.desc, ext: s.url, icon: 'ext', type: 'Site' }))];
  let sel = 0;
  let vus = [];
  function rendre() {
    const mots = sansAccent(input.value).split(/\s+/).filter(Boolean);
    vus = items.filter((it) => { const t = sansAccent(`${it.nom} ${it.mots || ''} ${it.type}`); return mots.every((m) => t.includes(m)); }).map((it) => [mots.every((m) => sansAccent(it.nom).includes(m)) ? 0 : 1, it]).sort((x, y) => x[0] - y[0]).map((x) => x[1]).slice(0, 30);
    if (user && input.value.trim()) vus.push({ nom: `Chercher « ${input.value.trim()} » sur tous les sites`, href: `/sites?q=${encodeURIComponent(input.value.trim())}`, icon: 'search', type: 'Sites' });
    sel = Math.min(sel, Math.max(0, vus.length - 1));
    fill(ul, vus.length ? vus.map((it, i) => h('li', { role: 'option', id: `res-${i}`, 'aria-selected': i === sel ? 'true' : 'false', onclick: () => aller(it), onpointermove: () => { if (sel !== i) { sel = i; marquer(); } } }, icon(it.icon), h('b', {}, it.nom), h('span', {}, it.type))) : h('li', { class: 'rien', style: 'display:block' }, 'Aucun résultat.'));
    marquer();
  }
  function marquer() { [...ul.children].forEach((li, i) => li.setAttribute('aria-selected', i === sel)); input.setAttribute('aria-activedescendant', vus.length ? `res-${sel}` : ''); ul.children[sel]?.scrollIntoView({ block: 'nearest' }); }
  function aller(it) { if (it.ext) { d.close(); window.open(it.ext, prefs.nouvelOnglet ? '_blank' : '_self', 'noopener'); } else location.href = it.href; }
  input.oninput = () => { sel = 0; rendre(); };
  d.onkeydown = (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (vus.length) { sel = (sel + (e.key === 'ArrowDown' ? 1 : vus.length - 1)) % vus.length; marquer(); } } else if (e.key === 'Enter' && vus[sel]) { e.preventDefault(); aller(vus[sel]); }
  };
  d.onclick = (e) => { if (e.target === d) d.close(); };
  d.onclose = () => d.remove();
  document.body.append(d);
  d.showModal();
  rendre();
  input.focus();
  if (user) {
    try { const { courses } = await api.get('/courses'); items = [...items, ...courses.map((c) => ({ nom: c.title, mots: `${matiere(c.matiere).nom} ${c.description} ${c.author.prenom}`, href: `/cours?id=${c.id}`, icon: matiere(c.matiere).icon, type: matiere(c.matiere).court }))]; rendre(); } catch { /* on garde pages et outils */ }
  }
}

/** En-tête standard d'une page. */
export const entete = (titre, texte, ...actions) => h('div', { class: 'entete' }, h('div', {}, h('h1', {}, titre), texte ? h('p', {}, texte) : null), actions.length ? h('div', { class: 'rang' }, actions) : null);

/** Les outils en tuiles de couleur. */
export const tuilesOutils = () => h('div', { class: 'tuiles-outils' }, OUTILS.map((o) => h('a', { class: `to aplat t-${o.teinte}`, href: `/outils/${o.id}` }, icon(o.icon), h('span', {}, o.court))));

/** Les grands outils, avec leur image. */
export const vitrine = (l, m) => h('div', { class: 'vitrine' }, l.map((o) => h('a', { class: `gr t-${m || o.mats[0] ? matiere(m || o.mats[0]).teinte : 'jaune'}`, href: lienLabo(o, m) }, h('img', { src: `/vitrine/${o.id}.webp`, alt: '', width: 900, height: 560, loading: 'lazy', decoding: 'async' }), h('span', {}, h('strong', {}, o.nom), h('small', {}, o.bref)))));
/** Les outils d'une matière. */
export const tuilesLabos = (l, m) => h('div', { class: 'tuiles-labos' }, l.map((o) => h('a', { class: `tl t-${m || o.mats[0] ? matiere(m || o.mats[0]).teinte : 'jaune'}`, href: lienLabo(o, m) }, h('span', { class: 'pic' }, icon(o.icon)), h('span', {}, h('strong', {}, o.nom), h('small', {}, o.bref)))));

/** Monte un outil : cadre, titre, XP de première utilisation du jour. */
export async function outil(id) {
  const o = OUTILS.find((x) => x.id === id);
  const { main, user } = await monter(id, { invite: true });
  const tete = entete(o.nom, o.desc);
  const txt = tete.firstChild;
  tete.prepend(h('div', { class: `entete-outil t-${o.teinte}` }, h('span', { class: 'pic gros-pic' }, icon(o.icon)), txt));
  main.classList.add(`t-${o.teinte}`);
  main.append(tete);
  if (user) api.post('/xp', { action: 'outil', ref: id }).catch(() => {});
  return { main, user, outil: o };
}
export { newId };

/** Annonce du site, avertissements reçus, parole coupée. */
function moderation(user, main) {
  const bandeau = h('div', { class: 'annonces' });
  main.before(bandeau);
  let ouverte = false;
  function montrer(u) {
    const a = u.annonce && localStorage.getItem('internate:annonce') !== String(u.annonce.id) ? u.annonce : null;
    fill(bandeau, a ? h('div', { class: `annonce ${a.ton}`, role: 'status' }, icon(a.ton === 'attention' ? 'warn' : 'info'), h('p', {}, a.texte), h('button', { class: 'ico', type: 'button', 'aria-label': 'Fermer l’annonce', onclick: () => { localStorage.setItem('internate:annonce', a.id); montrer({ ...u, annonce: null }); } }, icon('x'))) : null,
      u.lecture ? h('div', { class: 'annonce attention', role: 'status' }, icon('lock'), h('p', {}, 'Le site est en lecture seule pour le moment.')) : null,
      u.muet ? h('div', { class: 'annonce attention', role: 'status' }, icon('warn'), h('p', {}, `La modération t’empêche d’écrire ${u.muetFin}.`)) : null);
    if (u.avertissements?.length && !ouverte) {
      ouverte = true;
      const f = fenetre('Message de la modération', h('div', { class: 'form' }, u.avertissements.map((x) => h('div', { class: 'alerte err' }, icon('warn'), h('p', {}, h('strong', {}, x.type === 'muet' ? 'Tu ne peux plus écrire pour un moment. ' : 'Avertissement. '), x.raison)))), {
        pied: h('button', { class: 'btn plein', type: 'button', onclick: () => f.fermer() }, 'J’ai compris'), onclose: () => { ouverte = false; api.post('/me/avertissements').catch(() => {}); } });
    }
  }
  montrer(user);
  const relire = async () => { try { const r = await api.get('/me'); if (r.user) montrer(r.user); } catch { /* prochaine fois */ } };
  on('moderation', relire);
  if (user.muet && user.muet < Date.now() + 864e5) setTimeout(relire, user.muet - Date.now() + 1500);
}
