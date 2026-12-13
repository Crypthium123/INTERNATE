import { h, fill, icon, toast, erreur, saisie, liste, champ, confirmer, demander, fenetre, copier, vide, avatar, nomComplet, ilya, pluriel, sansAccent, occupe, telecharger } from '../core/dom.js';
import { api, on } from '../core/api.js';
import { monter, entete } from '../core/shell.js';
import { parcours } from '../../data/referentiel.js';
import { trouver, masquer, MOTS_DE_BASE } from '../logic/filtre.js';

const { main, user } = await monter('admin');
const KIND = { cours: 'Cours', commentaire: 'Commentaire', message: 'Message', personne: 'Personne' };
const SANCTION = { avertir: 'Avertissement', muet: 'Parole coupée', bannir: 'Compte suspendu' };
const MOTIFS = ['Insultes', 'Harcèlement', 'Contenu choquant', 'Spam ou pub', 'Infos privées partagées', 'Tricherie', 'Nom ou profil déplacé'];
const DUREES = [[1, '1 heure'], [24, '1 jour'], [72, '3 jours'], [168, '1 semaine'], [720, '30 jours'], [0, 'Sans fin']];
const TOUJOURS = 8.64e15;
const quand = (t) => (t >= TOUJOURS ? 'sans fin' : `jusqu’au ${new Date(t).toLocaleString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}`);

if (!user.admin && !user.modo) main.append(entete('Administration'), vide('lock', 'Réservé aux administrateurs', 'Cette page ne t’est pas accessible.', h('a', { class: 'btn', href: '/tableau-de-bord' }, 'Retour')));
else {
  const boss = user.admin;
  let d;
  const chiffres = h('div', { class: 'admin-chiffres' });
  const zone = h('div', { class: 'mod-zone' });
  const ONGLETS = [['signalements', 'Signalements', 'flag'], ['personnes', 'Personnes', 'users'], ['contenus', 'Contenus', 'search'], ['classes', 'Classes', 'book'], ...(boss ? [['reglages', 'Réglages', 'cog']] : []), ['journal', 'Journal', 'list']];
  let onglet = ONGLETS.some(([k]) => k === location.hash.slice(1)) ? location.hash.slice(1) : 'signalements';
  const barre = h('nav', { class: 'cats mod-onglets', 'aria-label': 'Sections de la modération' }, ONGLETS.map(([k, t, ic]) => h('button', { type: 'button', 'data-k': k, onclick: () => ouvrir(k) }, icon(ic), t, k === 'signalements' ? h('span', { class: 'pastille-n', hidden: true }) : null)));
  main.append(entete(boss ? 'Administration' : 'Modération', 'Les signalements, les personnes et les contenus de cet Internate.'), chiffres, barre, zone);

  const faire = (fn, msg) => async (e) => { const b = e?.currentTarget; await occupe(b?.tagName === 'BUTTON' ? b : null, async () => { if ((await fn()) === false) return; await charger(); if (msg) toast(msg, 'ok'); }); };
  const ico = (ic, label, fn, danger) => h('button', { class: `ico${danger ? ' danger' : ''}`, type: 'button', title: label, 'aria-label': label, onclick: fn }, icon(ic));
  const petit = (ic, t, fn, cls = '') => h('button', { class: `btn sm ${cls}`, type: 'button', onclick: fn }, icon(ic), t);
  const qui = (u) => h('button', { class: 'mod-qui', type: 'button', onclick: () => dossier(u.id) }, avatar(u), h('span', {}, nomComplet(u)));
  const etats = (u) => [u.admin ? h('span', { class: 'etq jaune' }, 'Admin') : u.modo ? h('span', { class: 'etq jaune' }, 'Modérateur') : null, u.banni > Date.now() ? h('span', { class: 'etq rouge' }, 'Suspendu') : null, u.muet > Date.now() ? h('span', { class: 'etq rouge' }, 'Parole coupée') : null, u.enligne ? h('span', { class: 'etq ok' }, 'En ligne') : null];
  const peut = (u) => u.id !== user.id && !u.admin && (boss || !u.modo);

  // ═══ Sanctionner ═══
  function sanctionner(u, raison = '') {
    let type = 'avertir';
    let heures = 24;
    const i = saisie({ required: true, minlength: 3, maxlength: 300, value: raison, autocomplete: 'off' });
    const AIDES = { avertir: 'Un message s’ouvre sur son écran, avec la raison.', muet: 'Plus de messages, de commentaires ni de cours pendant ce temps. Le reste marche.', bannir: 'Déconnexion immédiate et connexion refusée pendant ce temps.' };
    const aide = h('p', { class: 'discret' });
    const duree = liste(DUREES.filter(([v]) => boss || v).map(([v, t]) => [String(v), t]), '24', { 'aria-label': 'Durée', onchange: () => { heures = Number(duree.value); } });
    const cd = champ('Durée', duree);
    const types = h('div', { class: 'cats', style: 'margin:0', role: 'group', 'aria-label': 'Sanction' }, Object.entries(SANCTION).filter(([k]) => boss || k !== 'bannir').map(([k, t]) => h('button', { type: 'button', 'data-k': k, onclick: () => { type = k; maj(); } }, t)));
    const ok = h('button', { class: 'btn rouge-plein' }, 'Appliquer');
    const maj = () => { for (const b of types.children) b.setAttribute('aria-pressed', String(b.dataset.k === type)); aide.textContent = AIDES[type]; cd.hidden = type === 'avertir'; };
    const form = h('form', { class: 'form', id: 'form-sanction', onsubmit: (e) => { e.preventDefault(); occupe(ok, async () => { await api.post(`/admin/users/${u.id}/sanction`, { type, heures, raison: i.value.trim() }); f.fermer(); toast('Sanction appliquée.', 'ok'); await charger(); }); } },
      types, aide, cd, champ('Raison', i, { aide: `${u.prenom} verra cette raison.` }), h('div', { class: 'cats', style: 'margin:0' }, MOTIFS.map((m) => h('button', { type: 'button', onclick: () => { i.value = m; } }, m))));
    ok.setAttribute('form', form.id);
    maj();
    const f = fenetre(`Sanctionner ${nomComplet(u)}`, form, { pied: [h('button', { class: 'btn', type: 'button', onclick: () => f.fermer() }, 'Annuler'), ok] });
  }

  // ═══ Le dossier d'une personne ═══
  async function dossier(id) {
    let r; let j; let c;
    try { [r, j] = await Promise.all([api.get(`/admin/users/${id}`), api.get(`/admin/journal?qui=${id}`)]); } catch (e) { erreur(e); return; }
    const u = r.personne;
    const f = fenetre(nomComplet(u), h('div', {}), { grande: true });
    const suite = (fn, msg) => faire(async () => { if ((await fn()) === false) return false; f.fermer(); return true; }, msg);
    const messages = h('div', { class: 'mod-liste' });
    const voir = async () => { try { c = (await api.get(`/admin/contenus?type=message&qui=${id}`)).contenus; fill(messages, c.length ? c.map((x) => ligneContenu('message', x, voir)) : h('p', { class: 'discret' }, 'Aucun message.')); } catch (e) { erreur(e); } };
    const n = r.nombres;
    fill(f.el.querySelector('.fen-corps'), h('div', { class: 'pile-v' },
      h('div', { class: 'rang' }, avatar(u), h('div', {}, h('div', { class: 'rang', style: 'gap:6px' }, etats(u)), h('p', { class: 'discret' }, [u.email, parcours(u.annee, u.filiere), `inscription ${ilya(u.created)}`, u.vu ? `vu ${ilya(u.vu)}` : ''].filter(Boolean).join(', ')))),
      u.bio ? h('p', {}, `« ${u.bio} »`) : null,
      h('div', { class: 'mod-nombres' }, [[n.messages, 'messages'], [n.commentaires, 'commentaires'], [n.cours, 'cours'], [n.signalements, 'signalements'], [n.appareils, 'appareils']].map(([v, t]) => h('div', {}, h('b', {}, v), h('span', {}, t)))),
      u.banni > Date.now() ? h('p', { class: 'alerte err' }, icon('lock'), `Compte suspendu, ${quand(u.banni)}.`) : null, u.muet > Date.now() ? h('p', { class: 'alerte err' }, icon('warn'), `Parole coupée, ${quand(u.muet)}.`) : null,
      peut(u) ? h('div', { class: 'rang' },
        petit('warn', 'Sanctionner', () => { f.fermer(); sanctionner(u); }, 'rouge'),
        u.banni > Date.now() || u.muet > Date.now() ? petit('check', 'Lever la sanction', suite(() => api.post(`/admin/users/${id}/sanction`, { type: 'lever' }), 'Sanction levée.'), 'plein') : null,
        petit('logout', 'Déconnecter partout', suite(() => api.post(`/admin/users/${id}/deconnecter`), 'Déconnecté de tous ses appareils.')),
        petit('edit', 'Changer le profil', () => { f.fermer(); renommer(u); }),
        petit('eraser', 'Effacer ses messages', suite(async () => ((await confirmer('Effacer tous ses messages ?', `${pluriel(n.messages, 'message')} et ${pluriel(n.commentaires, 'commentaire')} de ${nomComplet(u)} seront effacés définitivement.`, { ok: 'Effacer', danger: true })) ? api.post(`/admin/users/${id}/vider`) : false), 'Messages effacés.')),
        boss ? petit('trash', 'Supprimer le compte', suite(async () => ((await confirmer('Supprimer ce compte ?', `Le compte de ${nomComplet(u)}, ses cours et ses messages seront effacés définitivement.`, { ok: 'Supprimer', danger: true })) ? api.del(`/admin/users/${id}`) : false), 'Compte supprimé.'), 'rouge') : null) : null,
      boss && u.id !== user.id ? h('div', { class: 'reglage' }, h('div', {}, h('strong', {}, 'Rôle'), h('p', {}, 'Un modérateur traite les signalements. Un admin gère aussi les comptes.')), role(u, f)) : null,
      boss ? h('div', { class: 'rang' }, petit('key', 'Créer un code de secours', () => codeSecours(u))) : null,
      h('section', {}, h('h2', { class: 'carte-titre' }, 'Sanctions'), r.sanctions.length ? h('ul', { class: 'mod-fil' }, r.sanctions.map((s) => h('li', {}, h('strong', {}, SANCTION[s.type]), ` ${s.raison}. `, h('span', { class: 'discret' }, `Par ${s.par}, ${ilya(s.created)}${s.jusqua ? `, ${quand(s.jusqua)}` : ''}`)))) : h('p', { class: 'discret' }, 'Aucune.')),
      r.classes.length ? h('p', { class: 'discret' }, `Classes : ${r.classes.map((k) => k.name).join(', ')}`) : null,
      h('section', {}, h('h2', { class: 'carte-titre' }, 'Ses messages'), messages),
      j.journal.length ? h('section', {}, h('h2', { class: 'carte-titre' }, 'Historique'), filJournal(j.journal)) : null));
    fill(messages, petit('eye', 'Afficher', voir));
  }
  const role = (u, f) => { const s = liste([['eleve', 'Étudiant'], ['modo', 'Modérateur'], ['admin', 'Admin']], u.admin ? 'admin' : u.modo ? 'modo' : 'eleve', { 'aria-label': 'Rôle', onchange: async () => { const v = s.value; if (v === 'admin' && !(await confirmer('Donner les droits d’administration ?', `${nomComplet(u)} pourra gérer tous les comptes et les contenus.`, { ok: 'Donner' }))) { s.value = u.modo ? 'modo' : 'eleve'; return; } try { await api.patch(`/admin/users/${u.id}`, { role: v }); toast('Rôle changé.', 'ok'); f.fermer(); await charger(); } catch (e) { erreur(e); s.value = u.admin ? 'admin' : u.modo ? 'modo' : 'eleve'; } } }); s.style.width = '200px'; return s; };
  function renommer(u) {
    const p = saisie({ value: u.prenom, required: true, maxlength: 40 }); const n = saisie({ value: u.nom, required: true, maxlength: 40 }); const b = saisie({ value: u.bio, rows: 3, maxlength: 300 });
    const ok = h('button', { class: 'btn plein' }, 'Enregistrer');
    const form = h('form', { class: 'form', id: 'form-nom', onsubmit: (e) => { e.preventDefault(); occupe(ok, async () => { await api.post(`/admin/users/${u.id}/nom`, { prenom: p.value, nom: n.value, bio: b.value }); f.fermer(); await charger(); toast('Profil changé.', 'ok'); }); } }, h('div', { class: 'duo' }, champ('Prénom', p), champ('Nom', n)), champ('Présentation', b, { optionnel: true }));
    ok.setAttribute('form', form.id);
    const f = fenetre('Changer le profil', form, { pied: ok });
  }
  async function codeSecours(u) {
    if (!(await confirmer('Créer un code de secours ?', `${nomComplet(u)} pourra changer son mot de passe avec. Son ancien code ne marchera plus.`, { ok: 'Créer' }))) return;
    try {
      const c = (await api.post(`/admin/users/${u.id}/recovery`)).recovery.match(/.{1,4}/g).join('-');
      fenetre(`Code de ${u.prenom}`, h('div', { class: 'form' }, h('p', {}, 'Transmets-lui ce code en main propre. Il ne sera plus affiché.'), h('div', { class: 'secours' }, c)), { pied: h('button', { class: 'btn plein', type: 'button', onclick: () => copier(c, 'Code copié') }, icon('copy'), 'Copier') });
    } catch (e) { erreur(e); }
  }

  // ═══ Signalements ═══
  function signalements() {
    const groupes = new Map();
    for (const r of d.reports) { const k = `${r.kind}:${r.target}`; if (!groupes.has(k)) groupes.set(k, []); groupes.get(k).push(r); }
    const l = [...groupes.values()].sort((a, b) => b.length - a.length || b[0].id - a[0].id);
    const max = Math.max(1, ...d.jours.map((j) => j.messages));
    fill(zone, h('div', { class: 'section-tete' }, h('h2', {}, 'Signalements')), l.length ? h('div', { class: 'pile-v' }, l.map((g) => {
      const r = g[0];
      const url = r.cours ? `/cours?id=${r.cours}` : null;
      return h('article', { class: 'carte mod-sig' }, h('div', { class: 'rang' }, h('span', { class: 'etq' }, KIND[r.kind]), g.length > 1 ? h('span', { class: 'etq rouge' }, `${g.length} signalements`) : null, r.masque ? h('span', { class: 'etq jaune' }, 'Caché en attendant') : null, r.classe ? h('span', { class: 'discret' }, r.classe) : null, r.auteur ? h('span', { class: 'mod-auteur' }, qui(r.auteur)) : null),
        r.autour ? h('div', { class: 'mod-autour' }, r.autour.map((m) => h('p', { class: m.vise ? 'vise' : '' }, h('b', {}, m.prenom), ' ', m.text))) : h('blockquote', {}, r.excerpt),
        h('ul', { class: 'mod-fil' }, g.map((x) => h('li', {}, h('strong', {}, x.reason), ' ', h('span', { class: 'discret' }, x.reason.startsWith('Filtre automatique') ? ilya(x.created) : `par ${nomComplet(x)}, ${ilya(x.created)}`)))),
        h('div', { class: 'rang' },
          h('button', { class: 'btn sm', type: 'button', onclick: faire(() => api.del(`/admin/reports/${r.id}`)) }, 'Ignorer'),
          url ? h('a', { class: 'btn sm', href: url }, 'Voir') : null,
          r.kind !== 'personne' ? petit(r.masque ? 'eye' : 'eyeoff', r.masque ? 'Montrer' : 'Cacher', faire(() => api.post(`/admin/contenus/${r.kind}/${r.target}/${r.masque ? 'montrer' : 'masquer'}`))) : null,
          r.auteur && peut(compte(r.auteur)) ? petit('warn', 'Sanctionner', () => sanctionner(compte(r.auteur), r.reason.replace(/^Filtre automatique.*/, 'Insultes'))) : null,
          r.kind !== 'personne' ? h('button', { class: 'btn rouge sm', type: 'button', onclick: faire(async () => ((await confirmer('Supprimer ce contenu ?', `« ${r.excerpt.slice(0, 120)} » sera supprimé définitivement.`, { ok: 'Supprimer', danger: true })) ? api.del(`/admin/reports/${r.id}?contenu`) : false)) }, 'Supprimer le contenu') : null));
    })) : vide('shield', 'Rien à signaler', 'Dès que quelqu’un signale un contenu, il arrive ici.'),
    h('section', { class: 'section' }, h('div', { class: 'section-tete' }, h('h2', {}, 'Les deux dernières semaines')), h('div', { class: 'carte mod-jours', role: 'img', 'aria-label': `Messages par jour : ${d.jours.map((j) => j.messages).join(', ')}` }, d.jours.map((j) => h('div', { title: `${pluriel(j.messages, 'message')}, ${pluriel(j.cours, 'cours', 'cours')}, ${pluriel(j.comptes, 'inscription')}` }, h('b', {}, j.messages || ''), h('i', { style: `height:${Math.max(3, (j.messages / max) * 100)}px` }), h('span', {}, j.jour.slice(8))))), h('p', { class: 'discret', style: 'margin-top:8px' }, 'Messages envoyés par jour.')));
  }
  const compte = (a) => d.users.find((u) => u.id === a.id) || { ...a, admin: 0, modo: 0 };

  // ═══ Personnes ═══
  let filtre = 'tous';
  let cherche = '';
  function personnes() {
    const tbody = h('tbody');
    const rien = h('p', { class: 'discret', style: 'padding:20px 12px', hidden: true }, 'Personne ne correspond.');
    const q = saisie({ type: 'search', placeholder: boss ? 'Nom ou email' : 'Nom', 'aria-label': 'Rechercher un utilisateur', value: cherche, oninput: () => { cherche = q.value; rendre(); } });
    const FILTRES = { tous: ['Tout le monde', () => true], ligne: ['En ligne', (u) => u.enligne], sanction: ['Sanctionnés', (u) => u.banni > Date.now() || u.muet > Date.now()], averti: ['Avertis', (u) => u.avertis > 0], equipe: ['Équipe', (u) => u.admin || u.modo] };
    const boutons = h('div', { class: 'cats', role: 'group', 'aria-label': 'Filtrer' }, Object.entries(FILTRES).map(([k, [t]]) => h('button', { type: 'button', 'data-k': k, onclick: () => { filtre = k; rendre(); } }, t)));
    function rendre() {
      const m = sansAccent(cherche.trim());
      const l = d.users.filter((u) => FILTRES[filtre][1](u) && sansAccent(`${nomComplet(u)} ${u.email}`).includes(m));
      for (const b of boutons.children) b.setAttribute('aria-pressed', String(b.dataset.k === filtre));
      rien.hidden = l.length > 0;
      fill(tbody, l.map((u) => h('tr', {}, h('td', {}, qui(u), h('div', { class: 'rang', style: 'gap:6px' }, etats(u)), u.email ? h('div', { class: 'discret petit' }, u.email) : null), h('td', { class: 'discret', style: 'white-space:nowrap' }, u.vu ? ilya(u.vu) : ilya(u.created)), h('td', { class: 'num' }, u.cours), h('td', { class: 'num' }, u.avertis || ''),
        h('td', {}, u.id === user.id ? h('span', { class: 'discret petit' }, 'Toi') : h('div', { class: 'rang', style: 'flex-wrap:nowrap;gap:2px;justify-content:flex-end' }, peut(u) ? ico('warn', `Sanctionner ${u.prenom}`, () => sanctionner(u)) : null, ico('eye', `Ouvrir le dossier de ${u.prenom}`, () => dossier(u.id)))))));
    }
    fill(zone, h('div', { class: 'section-tete', style: 'align-items:center' }, h('h2', {}, 'Personnes'), h('div', { class: 'avec-ico', style: 'width:min(280px,60%)' }, icon('search'), q)), boutons, h('div', { class: 'carte defile', style: 'padding:6px 8px' }, h('table', {}, h('thead', {}, h('tr', {}, ['Personne', 'Vue', 'Cours', 'Avertissements'].map((t) => h('th', {}, t)), h('th', {}, h('span', { class: 'sr' }, 'Actions')))), tbody), rien));
    rendre();
  }

  // ═══ Contenus ═══
  const TYPES = [['message', 'Messages'], ['commentaire', 'Commentaires'], ['cours', 'Cours'], ['fichier', 'Fichiers'], ['partage', 'Partages de classe']];
  let typ = 'message';
  let mot = '';
  function ligneContenu(t, x, apres) {
    const act = (fn) => async () => { try { if ((await fn()) === false) return; await apres(); } catch (e) { erreur(e); } };
    return h('div', { class: `mod-ligne${x.masque ? ' masque' : ''}` }, qui({ ...x, id: x.uid }), h('div', { class: 'mod-texte' }, h('p', {}, x.texte), h('span', { class: 'discret petit' }, `${x.lieu}, ${ilya(x.created)}`, x.masque ? ', caché' : '')),
      h('div', { class: 'rang', style: 'flex-wrap:nowrap;gap:2px' }, x.cours ? h('a', { class: 'ico', href: `/cours?id=${x.cours}`, 'aria-label': 'Ouvrir', title: 'Ouvrir' }, icon('ext')) : null,
        ['message', 'commentaire', 'cours'].includes(t) ? ico(x.masque ? 'eye' : 'eyeoff', x.masque ? 'Montrer' : 'Cacher', act(() => api.post(`/admin/contenus/${t}/${x.id}/${x.masque ? 'montrer' : 'masquer'}`))) : null,
        ico('trash', 'Supprimer', act(async () => ((await confirmer('Supprimer ?', `« ${x.texte.slice(0, 120)} » sera supprimé définitivement.`, { ok: 'Supprimer', danger: true })) ? api.del(`/admin/contenus/${t}/${x.id}`) : false)), true)));
  }
  function contenus() {
    const res = h('div', { class: 'mod-liste', 'aria-live': 'polite' });
    const q = saisie({ type: 'search', placeholder: 'Un mot, un début de phrase', 'aria-label': 'Chercher dans les contenus', value: mot, oninput: () => { mot = q.value; clearTimeout(t); t = setTimeout(lire, 250); } });
    let t; let n = 0;
    const cats = h('div', { class: 'cats', role: 'group', 'aria-label': 'Type de contenu' }, TYPES.map(([k, nom]) => h('button', { type: 'button', 'data-k': k, onclick: () => { typ = k; lire(); } }, nom)));
    async function lire() {
      for (const b of cats.children) b.setAttribute('aria-pressed', String(b.dataset.k === typ));
      const moi = ++n;
      try { const r = await api.get(`/admin/contenus?type=${typ}&q=${encodeURIComponent(mot.trim())}`); if (moi === n) fill(res, r.contenus.length ? r.contenus.map((x) => ligneContenu(typ, x, lire)) : h('p', { class: 'discret' }, 'Aucun résultat.')); } catch (e) { erreur(e); }
    }
    fill(zone, h('div', { class: 'section-tete', style: 'align-items:center' }, h('h2', {}, 'Contenus'), h('div', { class: 'avec-ico', style: 'width:min(320px,60%)' }, icon('search'), q)), cats, h('p', { class: 'discret', style: 'margin:-8px 0 14px' }, 'Les cours privés n’apparaissent jamais ici. Chaque consultation des messages est notée dans le journal.'), res);
    lire();
  }

  // ═══ Classes ═══
  async function classes() {
    const l = h('div', { class: 'mod-liste' });
    fill(zone, h('div', { class: 'section-tete' }, h('h2', {}, 'Classes')), l);
    try {
      const r = await api.get('/admin/classes');
      fill(l, r.classes.length ? r.classes.map((c) => h('div', { class: 'mod-ligne' }, h('div', { class: 'mod-texte' }, h('strong', {}, c.name), h('span', { class: 'discret petit' }, `${pluriel(c.membres, 'membre')}, ${pluriel(c.messages, 'message')}, créée par ${nomComplet(c)}`)), h('div', { class: 'rang' }, petit('users', 'Gérer', () => gerer(c.id))))) : h('p', { class: 'discret' }, 'Aucune classe.'));
    } catch (e) { erreur(e); }
  }
  async function gerer(id) {
    let r;
    try { r = await api.get(`/admin/classes/${id}`); } catch (e) { erreur(e); return; }
    const c = r.classe;
    const act = (fn, msg) => async () => { try { if ((await fn()) === false) return; f.fermer(); toast(msg, 'ok'); await charger(); } catch (e) { erreur(e); } };
    const f = fenetre(c.name, h('div', { class: 'pile-v' }, h('div', { class: 'rang' },
      petit('edit', 'Renommer', act(async () => { const v = await demander('Renommer la classe', 'Nom', { valeur: c.name, max: 50 }); return v ? api.patch(`/admin/classes/${id}`, { name: v }) : false; }, 'Classe renommée.')),
      petit('refresh', 'Changer le code', act(() => api.patch(`/admin/classes/${id}`, { code: true }), 'Nouveau code créé.')),
      boss ? petit('trash', 'Supprimer la classe', act(async () => ((await confirmer('Supprimer la classe ?', `La discussion de « ${c.name} » sera effacée pour tout le monde. Les cours partagés redeviendront privés.`, { ok: 'Supprimer', danger: true })) ? api.del(`/admin/classes/${id}`) : false), 'Classe supprimée.'), 'rouge') : null),
    h('div', { class: 'mod-liste' }, r.membres.map((m) => h('div', { class: 'mod-ligne' }, qui(m), h('div', { class: 'mod-texte' }, m.id === c.creator ? h('span', { class: 'etq jaune' }, 'Responsable') : null), m.id !== c.creator ? h('div', { class: 'rang', style: 'gap:2px;flex-wrap:nowrap' }, ico('crown', `Nommer ${m.prenom} responsable`, act(() => api.patch(`/admin/classes/${id}`, { creator: m.id }), 'Responsable changé.')), m.id !== user.id ? ico('kick', `Retirer ${m.prenom}`, act(() => api.del(`/admin/classes/${id}/membres/${m.id}`), 'Retiré de la classe.'), true) : null) : null)))), { grande: true });
  }

  // ═══ Réglages ═══
  function reglages() {
    const R = d.reglages;
    const envoyer = async (patch) => { try { d.reglages = (await api.patch('/admin/reglages', patch)).reglages; toast('Enregistré.', 'ok'); } catch (e) { erreur(e); } };
    const inter = (nom, v, fn) => h('label', { class: 'inter' }, h('input', { type: 'checkbox', role: 'switch', checked: v, 'aria-label': nom, onchange: (e) => fn(e.target.checked) }), h('i'));
    const ligne = (t, aide, c) => h('div', { class: 'reglage' }, h('div', {}, h('strong', {}, t), aide ? h('p', {}, aide) : null), c);
    const menu = (nom, o, v, fn) => { const s = liste(o, String(v), { 'aria-label': nom, onchange: () => fn(s.value) }); return s; };
    const mots = saisie({ rows: 6, value: R.mots.join('\n'), 'aria-label': 'Mots interdits', spellcheck: 'false' });
    const listeMots = () => mots.value.split('\n').map((x) => x.trim()).filter(Boolean);
    const essai = saisie({ placeholder: 'Écris une phrase pour essayer', 'aria-label': 'Essayer le filtre', oninput: () => { const n = trouver(essai.value, listeMots()).length; res.textContent = essai.value.trim() ? (n ? `${pluriel(n, 'mot interdit', 'mots interdits')} : ${masquer(essai.value, listeMots())}` : 'Rien d’interdit.') : ''; } });
    const res = h('p', { class: 'discret', 'aria-live': 'polite' });
    const texte = saisie({ rows: 3, maxlength: 300, value: R.annonce?.texte || '', 'aria-label': 'Annonce' });
    const ton = liste([['info', 'Information'], ['attention', 'Important']], R.annonce?.ton || 'info', { 'aria-label': 'Ton' });
    fill(zone, h('div', { class: 'param' },
      h('section', { class: 'carte' }, h('h2', {}, 'Le site'),
        ligne('Inscriptions ouvertes', 'Fermées, plus personne ne peut créer de compte.', inter('Inscriptions ouvertes', R.inscriptions, (v) => envoyer({ inscriptions: v }))),
        ligne('Lecture seule', 'Tout reste lisible, mais seule l’équipe peut écrire.', inter('Lecture seule', R.lecture, (v) => envoyer({ lecture: v })))),
      h('section', { class: 'carte' }, h('h2', {}, 'Les discussions'),
        ligne('Mode lent', 'Le temps à attendre entre deux messages.', menu('Mode lent', [['0', 'Désactivé'], ['5', '5 secondes'], ['15', '15 secondes'], ['30', '30 secondes'], ['60', '1 minute'], ['300', '5 minutes']], R.lent, (v) => envoyer({ lent: Number(v) }))),
        ligne('Interdire les liens', 'Les cours envoyés dans la discussion passent toujours.', inter('Interdire les liens', R.liens, (v) => envoyer({ liens: v }))),
        ligne('Cacher tout seul', 'Après plusieurs signalements, le contenu se cache en t’attendant.', menu('Cacher tout seul', [['0', 'Jamais'], ['2', 'Après 2 signalements'], ['3', 'Après 3 signalements'], ['5', 'Après 5 signalements'], ['10', 'Après 10 signalements']], R.seuil, (v) => envoyer({ seuil: Number(v) })))),
      h('section', { class: 'carte' }, h('h2', {}, 'Le filtre de mots'),
        ligne('Quand un mot interdit est écrit', null, menu('Filtre de mots', [['masquer', 'Le remplacer par des points'], ['bloquer', 'Refuser l’envoi'], ['signaler', 'Laisser et me prévenir'], ['non', 'Ne rien faire']], R.filtre, (v) => envoyer({ filtre: v }))),
        h('div', { class: 'form', style: 'padding:16px 0' }, champ('Mots interdits', mots, { aide: 'Un mot ou une expression par ligne. Les accents et les majuscules ne comptent pas.' }), h('div', { class: 'rang' }, petit('check', 'Enregistrer', () => envoyer({ mots: listeMots() }), 'plein'), petit('undo', 'Liste de départ', () => { mots.value = MOTS_DE_BASE.join('\n'); })), essai, res)),
      h('section', { class: 'carte' }, h('h2', {}, 'Une annonce pour tout le monde'), h('div', { class: 'form', style: 'padding:16px 0' }, champ('Annonce', texte), champ('Ton', ton), h('div', { class: 'rang' }, petit('send', 'Publier', () => envoyer({ annonce: { texte: texte.value, ton: ton.value } }), 'plein'), petit('trash', 'Retirer', () => { texte.value = ''; envoyer({ annonce: null }); }))))));
  }

  // ═══ Journal ═══
  const filJournal = (l) => h('ul', { class: 'mod-fil' }, l.map((x) => h('li', {}, h('strong', {}, x.nom), ` ${x.action} `, x.cible ? h('b', {}, x.cible) : null, x.detail ? h('span', {}, ` : ${x.detail}`) : null, ' ', h('span', { class: 'discret' }, ilya(x.created)))));
  async function journal() {
    const l = h('div', { class: 'pile-v' });
    const dl = petit('download', 'Télécharger', async () => { let t = []; let a = ''; try { for (let i = 0; i < 90; i++) { const r = await api.get(`/admin/journal${a ? `?avant=${a}` : ''}`); t = t.concat(r.journal); if (r.journal.length < 60) break; a = r.journal.at(-1).id; } telecharger('journal-moderation.csv', `﻿Date;Qui;Action;Cible;Détail\n${t.map((x) => [new Date(x.created).toLocaleString('fr-FR'), x.nom, x.action, x.cible, x.detail].map((v) => `"${String(v).replace(/^[=+@-]/, "'$&").replace(/"/g, '""')}"`).join(';')).join('\n')}`, 'text/csv;charset=utf-8'); } catch (e) { erreur(e); } });
    fill(zone, h('div', { class: 'section-tete' }, h('h2', {}, 'Journal'), dl), l);
    const suite = async (avant) => {
      try {
        const r = await api.get(`/admin/journal${avant ? `?avant=${avant}` : ''}`);
        l.querySelector('.plus')?.remove();
        if (!r.journal.length && !avant) fill(l, vide('list', 'Rien pour l’instant', 'Chaque action de l’équipe sera notée ici.'));
        else l.append(h('div', { class: 'carte' }, filJournal(r.journal)), ...(r.journal.length === 60 ? [h('button', { class: 'btn plus', type: 'button', onclick: () => suite(r.journal.at(-1).id) }, 'Voir la suite')] : []));
      } catch (e) { erreur(e); }
    };
    suite();
  }

  const VUES = { signalements, personnes, contenus, classes, reglages, journal };
  function ouvrir(k) { onglet = k; history.replaceState(null, '', `#${k}`); rendre(); }
  function rendre() {
    const s = d.stats;
    fill(chiffres, [[s.enligne, 'en ligne'], [s.users, s.users > 1 ? 'comptes' : 'compte'], [s.classes, s.classes > 1 ? 'classes' : 'classe'], [s.sanctions, s.sanctions > 1 ? 'sanctions en cours' : 'sanction en cours']].map(([n, t]) => h('div', {}, h('b', { class: 'num' }, n), h('span', {}, t))));
    for (const b of barre.children) b.setAttribute('aria-pressed', String(b.dataset.k === onglet));
    const p = barre.querySelector('.pastille-n');
    p.hidden = !d.reports.length;
    p.textContent = d.reports.length;
    VUES[onglet]();
  }
  async function charger() { d = await api.get('/admin'); rendre(); }
  charger().catch(erreur);
  // Un signalement arrive : on rafraîchit, sauf si la personne est en train d'écrire.
  on('notification', async () => { if (onglet !== 'signalements') { try { d = await api.get('/admin'); const p = barre.querySelector('.pastille-n'); p.hidden = !d.reports.length; p.textContent = d.reports.length; } catch { /* au prochain */ } } else charger().catch(() => {}); });
}
