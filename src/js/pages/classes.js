import { h, fill, icon, toast, erreur, gain, saisie, confirmer, demander, occupe, copier, vide, avatar, nomComplet, pluriel, fenetre, sansAccent } from '../core/dom.js';
import { matiere } from '../../data/referentiel.js';
import { signaler } from '../core/signaler.js';
import { api, on, bus } from '../core/api.js';
import { monter, entete } from '../core/shell.js';
import { prefs } from '../core/prefs.js';
import { teinteDe } from '../core/couverture.js';

const { main, user } = await monter('classes');
const id = new URLSearchParams(location.search).get('id');

// ═══ Liste ═══
async function pageListe() {
  const nom = saisie({ required: true, maxlength: 50, placeholder: 'Terminale G3', 'aria-label': 'Nom de la classe' });
  const bNom = h('button', { class: 'btn plein' }, 'Créer');
  const code = saisie({ required: true, maxlength: 9, placeholder: 'Code à 6 caractères', 'aria-label': 'Code de la classe', class: 'saisie code', autocomplete: 'off', spellcheck: 'false' });
  const bCode = h('button', { class: 'btn plein' }, 'Rejoindre');
  const grille = h('div', { class: 'classes-grille' }, h('div', { class: 'squelette' }), h('div', { class: 'squelette' }));
  const rejoindre = (e) => {
    e.preventDefault();
    occupe(bCode, async () => { const r = await api.post('/classes/join', { code: code.value }); gain(r.points, `Bienvenue dans ${r.class.name}.`); location.href = `/classes?id=${r.class.id}`; });
  };
  const creer = (e) => {
    e.preventDefault();
    if (!nom.value.trim()) return;
    occupe(bNom, async () => { const r = await api.post('/classes', { name: nom.value }); location.href = `/classes?id=${r.class.id}`; });
  };
  main.append(entete('Classes', 'Un code, et toute la classe partage ses cours et discute au même endroit.'),
    h('div', { class: 'classes-haut' }, h('section', { class: 'carte' }, h('h2', {}, 'Rejoindre une classe'), h('form', { onsubmit: rejoindre }, code, bCode)), h('section', { class: 'carte' }, h('h2', {}, 'Créer une classe'), h('form', { onsubmit: creer }, nom, bNom))), grille);
  async function charger() {
    try {
      const { classes } = await api.get('/classes');
      fill(grille, classes.map((c) => h('a', { class: `classe aplat t-${teinteDe(c.id)}`, href: `/classes?id=${c.id}` }, h('h3', {}, c.name), c.unread ? h('span', { class: 'pastille', title: pluriel(c.unread, 'nouveau message', 'nouveaux messages') }, c.unread) : null,
        h('div', { class: 'infos' }, h('span', {}, icon('users'), pluriel(c.members, 'membre')), h('span', {}, icon('book'), pluriel(c.courses, 'cours', 'cours')), c.creator ? h('span', {}, icon('crown'), 'Créée par toi') : null))));
      if (!classes.length) fill(grille, h('div', { style: 'grid-column:1/-1' }, vide('users', 'Pas encore de classe', 'Demande le code à quelqu’un de ta classe, ou crée-la et envoie le code aux autres.')));
    } catch (e) { fill(grille, h('div', { style: 'grid-column:1/-1' }, vide('off', 'Impossible de charger tes classes', e.message))); }
  }
  charger();
  let t;
  const bientot = () => { clearTimeout(t); t = setTimeout(charger, 200); };
  on('classes', bientot);
  on('message', bientot);
  bus.addEventListener('reconnexion', charger);
}

// ═══ Une classe ═══
const heure = (t) => new Date(t).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
function nomJour(t) {
  const d = new Date(t);
  const auj = new Date();
  const hier = new Date();
  hier.setDate(hier.getDate() - 1);
  if (d.toDateString() === auj.toDateString()) return 'Aujourd’hui';
  if (d.toDateString() === hier.toDateString()) return 'Hier';
  const s = d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: d.getFullYear() === auj.getFullYear() ? undefined : 'numeric' });
  return s[0].toUpperCase() + s.slice(1);
}

async function pageClasse() {
  let k;
  let membres = [];
  const msgs = new Map();
  let encore = false;
  let chargeAnciens = false;
  let parti = false;

  const titre = h('h1', {});
  const fil = h('div', { class: 'fil', role: 'log', 'aria-label': 'Discussion de la classe', tabindex: '0' });
  const txt = saisie({ rows: 1, maxlength: 1000, placeholder: 'Écrire à la classe', 'aria-label': 'Ton message', onkeydown: (e) => { if (e.key === 'Enter' && !e.isComposing && (prefs.entree ? !e.shiftKey : e.ctrlKey || e.metaKey)) { e.preventDefault(); form.requestSubmit(); } } });
  const bEnvoi = h('button', { class: 'btn plein', 'aria-label': 'Envoyer' }, icon('send'));
  const bCours = h('button', { class: 'btn joindre', type: 'button', 'aria-label': 'Envoyer un cours', title: 'Envoyer un cours', onclick: () => envoyerCours() }, icon('book'));
  const form = h('form', { class: 'ecrire', onsubmit: (e) => {
    e.preventDefault();
    const text = txt.value.trim();
    if (!text || bEnvoi.disabled) return;
    txt.value = '';
    occupe(bEnvoi, async () => {
      try { const r = await api.post(`/classes/${id}/messages`, { text }); msgs.set(r.message.id, r.message); rendreFil(true); } catch (err) { if (!txt.value) txt.value = text; throw err; }
    });
    txt.focus();
  } }, bCours, txt, bEnvoi);
  const infos = h('aside', { class: 'infos-classe', 'aria-label': 'Informations de la classe' });
  const bInfos = h('button', { class: 'ico infos-btn', type: 'button', 'aria-label': 'Informations de la classe', 'aria-expanded': 'false', onclick: () => { const v = salon.classList.toggle('infos'); bInfos.setAttribute('aria-expanded', v); retour.hidden = !v; } }, icon('info'));
  const retour = h('button', { class: 'btn infos-btn', type: 'button', hidden: true, style: 'align-self:start', onclick: () => bInfos.click() }, icon('left'), 'Revenir à la discussion');
  const salon = h('div', { class: 'salon' }, h('section', { class: 'chat' }, h('div', { class: 'chat-tete' }, h('a', { class: 'ico', href: '/classes', 'aria-label': 'Toutes les classes' }, icon('left')), titre, h('a', { class: 'btn sm plein', 'aria-label': 'Travailler ensemble', href: `/travail?id=${id}` }, icon('agenda'), h('span', {}, 'Devoirs et quiz')), h('a', { class: 'btn sm', 'aria-label': 'Cours de la classe', href: `/cours?vue=${id}` }, icon('book'), h('span', {}, 'Cours')), bInfos), fil, form), infos);

  const enBas = () => fil.scrollHeight - fil.scrollTop - fil.clientHeight < 90;
  // ── cours dans la conversation ──
  const cours = new Map();
  function carteCours(cid, url) {
    const el = h('a', { class: 'carte-cours t-ardoise', href: url }, icon('book'), h('strong', {}, 'Un cours'), h('span', {}, 'Ouvrir'));
    if (!cours.has(cid)) cours.set(cid, api.get(`/courses/${encodeURIComponent(cid)}`).then((r) => r.course, (e) => { if (e.status !== 403 && e.status !== 404) cours.delete(cid); return null; }));
    cours.get(cid).then((c) => {
      const k2 = c && matiere(c.matiere);
      el.className = `carte-cours ${c ? `t-${k2.teinte}` : 'perdue'}`;
      if (!c) el.removeAttribute('href');
      const bas = enBas();
      fill(el, icon(c ? k2.icon : 'lock'), h('strong', {}, c ? c.title : 'Cours indisponible'), h('span', {}, c ? `${k2.nom}, par ${c.author.prenom}` : 'Supprimé, ou pas partagé avec toi'));
      if (bas) fil.scrollTop = fil.scrollHeight;
    });
    return el;
  }
  /** Le texte d'un message : liens cliquables, et une carte pour chaque cours. */
  function corpsMsg(t) {
    return t.split(/(https?:\/\/[^\s<>"]+|(?<!\S)\/cours\?id=[\w-]+)/).map((x, i) => {
      if (i % 2 === 0) return x;
      const fin = /[.,;:!?)\]»]+$/.exec(x)?.[0] || '';
      const net = x.slice(0, x.length - fin.length);
      let u;
      try { u = new URL(net, location.origin); } catch { return x; }
      const cid = /^\/cours(\.html)?$/.test(u.pathname) && u.origin === location.origin && u.searchParams.get('id');
      return [cid ? carteCours(cid, `/cours?id=${encodeURIComponent(cid)}`) : h('a', { href: u.href, target: '_blank', rel: 'noopener noreferrer nofollow' }, net), fin];
    });
  }
  async function envoyerCours() {
    let l;
    try { ({ courses: l } = await api.get('/courses')); } catch (e) { erreur(e); return; }
    l.sort((a, b) => (b.author.id === user.id) - (a.author.id === user.id) || (b.updated || 0) - (a.updated || 0));
    const voit = (c) => c.visibility === 'public' || (c.visibility === 'classe' && c.class_id === id);
    l.sort((a, b) => voit(b) - voit(a));
    const ul = h('div', { class: 'choix-cours' });
    const q = saisie({ type: 'search', placeholder: 'Chercher un cours', 'aria-label': 'Chercher un cours', oninput: () => lister() });
    const lister = () => { const t = sansAccent(q.value); const vus = l.filter((c) => sansAccent(`${c.title} ${matiere(c.matiere).nom}`).includes(t)).slice(0, 60); fill(ul, vus.length ? vus.map((c) => h('button', { type: 'button', class: `t-${matiere(c.matiere).teinte}`, disabled: !voit(c), onclick: async (e) => { const b = e.currentTarget; b.disabled = true; try { const r = await api.post(`/classes/${id}/messages`, { text: `/cours?id=${c.id}` }); msgs.set(r.message.id, r.message); f.fermer(); rendreFil(true); } catch (err) { b.disabled = false; erreur(err); } } }, h('span', { class: 'pic' }, icon(matiere(c.matiere).icon)), h('strong', {}, c.title), h('span', {}, voit(c) ? `${matiere(c.matiere).nom}, par ${c.author.id === user.id ? 'toi' : c.author.prenom}` : c.visibility === 'prive' ? 'Privé : partage-le d’abord avec la classe' : 'Réservé à une autre classe'))) : h('p', { class: 'discret' }, l.length ? 'Aucun cours à ce nom.' : 'Aucun cours pour l’instant.')); };
    lister();
    const f = fenetre('Envoyer un cours', h('div', { class: 'form' }, l.length > 6 ? q : null, ul, h('a', { class: 'lien', href: `/cours?nouveau&classe=${id}` }, 'Écrire un nouveau cours')));
  }
  function rendreFil(forcer = false) {
    const bas = forcer || enBas();
    const l = [...msgs.values()].sort((a, b) => a.id - b.id);
    const out = [];
    if (encore) out.push(h('button', { class: 'btn nu sm', type: 'button', style: 'align-self:center', onclick: anciens }, 'Messages précédents'));
    let prec = null;
    l.forEach((m, i) => {
      const nj = !prec || new Date(prec.created).toDateString() !== new Date(m.created).toDateString();
      if (nj) out.push(h('div', { class: 'jour' }, nomJour(m.created)));
      const debut = nj || prec.author.id !== m.author.id || m.created - prec.created > 300e3;
      const suivant = l[i + 1];
      const fin = !suivant || suivant.author.id !== m.author.id || suivant.created - m.created > 300e3;
      const moi = m.author.id === user.id;
      out.push(h('div', { class: `msg${moi ? ' moi-msg' : ''}${debut ? ' debut' : ''}${fin ? '' : ' suite'}` }, avatar(m.author), h('div', { class: 'bloc' }, debut ? h('div', { class: 'nom' }, nomComplet(m.author)) : null, h('div', { class: 'texte' }, corpsMsg(m.text), h('span', { class: 'heure' }, heure(m.created)))),
        moi || k.creator || user.admin || user.modo ? h('button', { class: 'ico danger', type: 'button', 'aria-label': 'Supprimer ce message', onclick: () => supprimer(m) }, icon('trash')) : null,
        moi ? null : h('button', { class: 'ico', type: 'button', 'aria-label': 'Signaler ce message', onclick: () => signaler('message', m.id) }, icon('flag'))));
      prec = m;
    });
    if (!l.length) out.push(h('p', { style: 'margin:auto;text-align:center;max-width:36ch', class: 'discret' }, 'Personne n’a encore rien écrit. Lance la discussion !'));
    const y = fil.scrollTop;
    fill(fil, out);
    fil.scrollTop = bas ? fil.scrollHeight : y;
  }
  async function anciens() {
    if (chargeAnciens) return;
    chargeAnciens = true;
    try {
      const r = await api.get(`/classes/${id}/messages?before=${Math.min(...msgs.keys())}`);
      for (const m of r.messages) msgs.set(m.id, m);
      encore = r.more;
      const reste = fil.scrollHeight - fil.scrollTop;
      rendreFil();
      fil.scrollTop = fil.scrollHeight - reste;
    } catch (e) { erreur(e); }
    chargeAnciens = false;
  }
  async function supprimer(m) {
    if (!(await confirmer('Supprimer ce message ?', m.text.slice(0, 140), { ok: 'Supprimer', danger: true }))) return;
    try { await api.del(`/messages/${m.id}`); msgs.delete(m.id); rendreFil(); } catch (e) { erreur(e); }
  }
  const vu = () => { if (!document.hidden) api.post(`/classes/${id}/seen`).catch(() => {}); };

  const act = (fn) => async () => { try { await fn(); } catch (e) { erreur(e); } };
  const partir = async (fn) => { parti = true; try { await fn(); location.href = '/classes'; } catch (e) { parti = false; throw e; } };
  const renommer = act(async () => { const n = await demander('Renommer la classe', 'Nom', { valeur: k.name, max: 50 }); if (n) await api.patch(`/classes/${id}`, { name: n }); });
  const changerCode = act(async () => {
    if (!(await confirmer('Changer le code ?', 'L’ancien code ne marchera plus. Les membres actuels restent.', { ok: 'Changer' }))) return;
    const r = await api.post(`/classes/${id}/code`);
    toast(`Nouveau code : ${r.code}`, 'ok');
  });
  const supprimerClasse = act(async () => { if (await confirmer('Supprimer la classe ?', `La discussion de « ${k.name} » sera effacée pour tout le monde. Les cours partagés redeviendront privés.`, { ok: 'Supprimer', danger: true })) await partir(() => api.del(`/classes/${id}`)); });
  const quitter = act(async () => { if (await confirmer('Quitter la classe ?', 'Tu n’auras plus accès à la discussion ni aux cours de cette classe.', { ok: 'Quitter', danger: true })) await partir(() => api.del(`/classes/${id}/members/${user.id}`)); });
  const retirer = (m) => act(async () => { if (await confirmer(`Retirer ${m.prenom} ?`, `${nomComplet(m)} n’aura plus accès à la classe. Pour empêcher son retour, change aussi le code.`, { ok: 'Retirer', danger: true })) await api.del(`/classes/${id}/members/${m.id}`); });

  function rendreInfos() {
    titre.textContent = k.name;
    titre.title = k.name;
    document.title = `${k.name} · Internate`;
    fill(infos, retour, h('section', { class: 'carte' }, h('h2', {}, 'Inviter'), h('div', { class: 'codeclasse' }, h('b', {}, k.code), h('button', { class: 'ico', type: 'button', 'aria-label': 'Copier le code', onclick: () => copier(k.code, 'Code copié') }, icon('copy'))), h('p', { class: 'discret petit', style: 'margin-top:8px' }, 'À entrer dans « Rejoindre une classe ».')),
      h('section', { class: 'carte' }, h('h2', { style: 'margin-bottom:8px' }, pluriel(membres.length, 'membre')), membres.map((m) => h('div', { class: 'membre' }, avatar(m), h('span', {}, nomComplet(m), m.id === user.id ? h('span', { class: 'discret' }, ' (toi)') : null),
        m.creator ? h('span', { title: 'A créé la classe', role: 'img', 'aria-label': 'A créé la classe', style: 'flex:none' }, icon('crown')) : k.creator ? h('button', { class: 'ico danger', type: 'button', 'aria-label': `Retirer ${m.prenom}`, onclick: retirer(m) }, icon('kick')) : null, m.id !== user.id ? h('button', { class: 'ico', type: 'button', 'aria-label': `Signaler ${m.prenom}`, title: 'Signaler', onclick: () => signaler('personne', m.id) }, icon('flag')) : null))),
      h('section', { class: 'carte form', style: 'gap:8px' }, h('h2', {}, 'Réglages'), k.creator ? [h('button', { class: 'btn sm', type: 'button', onclick: renommer }, icon('edit'), 'Renommer'), h('button', { class: 'btn sm', type: 'button', onclick: changerCode }, icon('refresh'), 'Changer le code'), h('button', { class: 'btn rouge sm', type: 'button', onclick: supprimerClasse }, icon('trash'), 'Supprimer la classe')]
        : h('button', { class: 'btn rouge sm', type: 'button', onclick: quitter }, icon('logout'), 'Quitter la classe')));
  }
  async function chargerInfos() { const r = await api.get(`/classes/${id}`); k = r.class; membres = r.membres; rendreInfos(); }
  async function chargerMsgs() {
    const r = await api.get(`/classes/${id}/messages`);
    const premier = !msgs.size;
    for (const m of r.messages) msgs.set(m.id, m);
    if (premier) encore = r.more;
    rendreFil(premier);
    vu();
  }
  const perdue = (e) => { if (!parti) fill(main, h('a', { class: 'retour', href: '/classes' }, icon('left'), 'Toutes les classes'), vide('users', 'Classe introuvable', e.message)); };
  const verifier = () => chargerInfos().catch((e) => { if (e.status === 404) perdue(e); });

  main.append(salon);
  try { await chargerInfos(); await chargerMsgs(); } catch (e) { perdue(e); return; }
  document.fonts?.ready.then(() => rendreFil(true));
  if (matchMedia('(hover: hover)').matches) txt.focus();

  on('message', (m) => { if (m.class_id !== id) return; msgs.set(m.id, m); rendreFil(m.author.id === user.id); vu(); });
  on('message-supprime', (m) => { if (m.class_id === id && msgs.delete(m.id)) rendreFil(); });
  on('messages-revus', async (m) => { if (m.class_id !== id) return; msgs.clear(); await chargerMsgs().catch(() => {}); rendreFil(); });
  let t;
  on('classes', () => { clearTimeout(t); t = setTimeout(verifier, 200); });
  bus.addEventListener('reconnexion', () => { verifier(); chargerMsgs().catch(() => {}); });
  document.addEventListener('visibilitychange', vu);
}

if (id) pageClasse(); else pageListe();
