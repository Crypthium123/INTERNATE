// La modération : sanctions, contenus masqués, filtre de mots, réglages, journal.
import { dayKey } from './db.js';
import { trouver, masquer, MOTS_DE_BASE } from '../src/js/logic/filtre.js';

const TOUJOURS = 8.64e15;
const DEFAUT = { mots: MOTS_DE_BASE, filtre: 'masquer', seuil: 3, inscriptions: true, lecture: false, liens: false, lent: 0, annonce: null };
const TABLES = { cours: 'courses', commentaire: 'comments', message: 'messages' };
const ECRIRE = /^\/(courses(\/[\w-]+(\/(comments|files))?)?|classes(\/[\w-]+(\/(messages|partages|quiz))?)?)$/;
const LECTURE = /^\/(courses|classes|comments|messages|partages|files)\b(?!.*\/(seen|progress)$)/;

export function createModeration({ db, fail, str, oneOf, notify, push, pushAll, pushClass, pushCourse, now, coupe, enLigne, deleteCourse, deleteMessage, removeFiles, newCode, modo, admin, routes }) {
  const staff = (u) => !!(u && (u.admin || u.modo));
  const reglages = { ...DEFAUT };
  for (const r of db.all('SELECT cle, json FROM moderation')) if (r.cle in DEFAUT) reglages[r.cle] = JSON.parse(r.json);
  const regler = (cle, v) => { reglages[cle] = v; db.run('INSERT INTO moderation VALUES (?,?) ON CONFLICT DO UPDATE SET json = excluded.json', cle, JSON.stringify(v)); };
  const noter = (u, action, cible = '', detail = '', personne = '') => {
    db.run('INSERT INTO journal (par,nom,action,cible,detail,personne,created) VALUES (?,?,?,?,?,?,?)', u.id, `${u.prenom} ${u.nom}`, action, cible.slice(0, 120), detail.slice(0, 300), personne, now());
    db.run('DELETE FROM journal WHERE id <= (SELECT MAX(id) FROM journal) - 5000');
  };
  const date = (t) => new Date(t).toLocaleString('fr-FR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
  const fin = (t) => (t >= TOUJOURS ? 'définitivement' : `jusqu’au ${date(t)}`);
  const nom = (u) => `${u.prenom} ${u.nom}`;
  const personne = (id) => db.get('SELECT * FROM users WHERE id = ?', id) || fail(404, 'Utilisateur introuvable.');
  /** Personne ne sanctionne un admin, et un modérateur ne touche pas à un autre modérateur. */
  const cible = (id, par) => {
    const u = personne(id);
    if (u.id === par.id) fail(400, 'Tu ne peux pas te modérer toi-même.');
    if (u.admin) fail(403, 'Retire d’abord ses droits d’administration.');
    if (u.modo && !par.admin) fail(403, 'Seul un admin peut modérer un modérateur.');
    return u;
  };

  // ── ce qui s'applique à chaque requête ──
  const banni = (u) => u.banni > now();
  const refus = (u) => { const s = db.get("SELECT raison FROM sanctions WHERE user_id = ? AND type = 'bannir' ORDER BY id DESC LIMIT 1", u.id); return `Ton compte est suspendu ${fin(u.banni)}.${s?.raison ? ` Raison : ${s.raison}` : ''}`; };
  const CHAMPS = ['title', 'description', 'name', 'titre', 'note', 'prenom', 'nom', 'bio', 'cartes', 'questions'];
  function controler(user, method, path, body) {
    if (method !== 'POST' && method !== 'PATCH' && method !== 'PUT') return;
    if (!staff(user)) {
      if (user && reglages.lecture && LECTURE.test(path)) fail(403, 'Le site est en lecture seule pour le moment.');
      if (user && user.muet > now() && ECRIRE.test(path)) fail(403, `La modération t’empêche d’écrire ${fin(user.muet)}.`);
    }
    if (reglages.filtre === 'non' || path.startsWith('/admin') || path.startsWith('/store')) return;
    const vus = CHAMPS.map((k) => (typeof body[k] === 'string' ? body[k] : body[k] ? JSON.stringify(body[k]) : '')).join('\n');
    if (vus.trim() && trouver(vus, reglages.mots).length) fail(400, 'Ce texte contient un mot interdit ici. Change-le pour continuer.');
  }
  const dernier = new Map();
  /** Passe un message ou un commentaire au filtre. */
  function texte(user, t, discussion) {
    if (!staff(user)) {
      if (discussion && reglages.liens && /(https?:\/\/|www\.)(?!\S*\/cours\?id=)/i.test(t)) fail(403, 'Les liens sont interdits dans les discussions.');
      if (discussion && reglages.lent) {
        const reste = Math.ceil(((dernier.get(user.id) || 0) + reglages.lent * 1000 - now()) / 1000);
        if (reste > 0) fail(429, `Mode lent : attends encore ${reste} s.`);
        dernier.set(user.id, now());
      }
    }
    const l = reglages.filtre === 'non' ? [] : trouver(t, reglages.mots);
    if (!l.length) return { t };
    if (reglages.filtre === 'bloquer') fail(400, 'Ce texte contient un mot interdit ici. Change-le pour continuer.');
    return reglages.filtre === 'masquer' ? { t: masquer(t, reglages.mots) } : { t, alerte: l[0].mot };
  }
  function alerter(user, kind, target, t, mot) {
    db.run('INSERT INTO reports (user_id,kind,target,excerpt,reason,created) VALUES (?,?,?,?,?,?)', user.id, kind, String(target), t.slice(0, 300), `Filtre automatique : « ${mot} »`, now());
    prevenir('Mot interdit repéré', t);
  }
  const prevenir = (titre, t) => { for (const a of db.all('SELECT id FROM users WHERE admin = 1 OR modo = 1')) notify(a.id, 'signalement', titre, t, '/admin'); };

  // ── contenus ──
  const lire = (kind, id) => db.get(`SELECT * FROM ${TABLES[kind]} WHERE id = ?`, id);
  const extrait = (kind, x) => (kind === 'cours' ? x.title : x.text);
  function masque(kind, x, v) {
    db.run(`UPDATE ${TABLES[kind]} SET masque = ? WHERE id = ?`, v ? 1 : 0, x.id);
    if (kind === 'cours') pushCourse(x, 'cours');
    else if (kind === 'commentaire') pushCourse(lire('cours', x.course_id), 'commentaire', { course_id: x.course_id });
    else pushClass(x.class_id, 'messages-revus', { class_id: x.class_id });
  }
  function effacer(kind, x) {
    if (kind === 'cours') deleteCourse(x);
    else if (kind === 'message') deleteMessage(x);
    else { const c = lire('cours', x.course_id); db.run('DELETE FROM comments WHERE id = ?', x.id); pushCourse(c, 'commentaire', { course_id: x.course_id }); }
    db.run('DELETE FROM reports WHERE kind = ? AND target = ?', kind, String(x.id));
  }
  /** Après assez de signalements différents, le contenu se cache tout seul en attendant un humain. */
  function signale(kind, target) {
    if (!reglages.seuil || !TABLES[kind]) return;
    const n = db.get("SELECT COUNT(DISTINCT user_id) n FROM reports WHERE kind = ? AND target = ? AND reason NOT LIKE 'Filtre automatique%'", kind, target).n;
    const x = lire(kind, target);
    if (x && !x.masque && n >= reglages.seuil) {
      masque(kind, x, true);
      noter({ id: '', prenom: 'Internate', nom: '' }, 'a caché automatiquement', extrait(kind, x), `${n} signalements`, x.user_id);
    }
  }
  function contexte(r) {
    if (r.kind === 'personne') { const u = db.get('SELECT id, prenom, nom, couleur FROM users WHERE id = ?', r.target); return u ? { auteur: u } : null; }
    const x = lire(r.kind, r.target);
    if (!x) return null;
    const out = { auteur: db.get('SELECT id, prenom, nom, couleur FROM users WHERE id = ?', x.user_id), masque: !!x.masque, cours: r.kind === 'cours' ? x.id : x.course_id };
    if (r.kind === 'message') {
      const q = (s) => db.all(`SELECT m.id, m.text, m.created, u.prenom FROM messages m JOIN users u ON u.id = m.user_id WHERE m.class_id = ? AND ${s} LIMIT 3`, x.class_id, x.id);
      out.autour = [...q('m.id < ? ORDER BY m.id DESC').reverse(), { id: x.id, text: x.text, created: x.created, prenom: out.auteur.prenom, vise: true }, ...q('m.id > ? ORDER BY m.id')];
      out.classe = db.get('SELECT name FROM classes WHERE id = ?', x.class_id)?.name;
    }
    return out;
  }

  // ══ Modérateurs et admins ══
  modo['GET /admin'] = ({ user }) => {
    const n = (q, ...a) => db.get(q, ...a).n;
    const jours = Array.from({ length: 14 }, (_, i) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - 13 + i); const f = new Date(d); f.setDate(f.getDate() + 1); return { jour: dayKey(d), messages: n('SELECT COUNT(*) n FROM messages WHERE created >= ? AND created < ?', +d, +f), cours: n('SELECT COUNT(*) n FROM courses WHERE created >= ? AND created < ?', +d, +f), comptes: n('SELECT COUNT(*) n FROM users WHERE created >= ? AND created < ?', +d, +f) }; });
    const reports = db.all('SELECT r.id, r.user_id, r.kind, r.target, r.excerpt, r.reason, r.created, u.prenom, u.nom FROM reports r JOIN users u ON u.id = r.user_id ORDER BY r.id DESC LIMIT 200');
    return {
      stats: { users: n('SELECT COUNT(*) n FROM users'), courses: n('SELECT COUNT(*) n FROM courses'), classes: n('SELECT COUNT(*) n FROM classes'), actifs: n('SELECT COUNT(DISTINCT user_id) n FROM xp_log WHERE day = ?', dayKey()), sanctions: n('SELECT COUNT(*) n FROM users WHERE banni > ?1 OR muet > ?1', now()), enligne: enLigne().length },
      users: db.all(`SELECT u.id, ${user.admin ? 'u.email,' : "'' AS email,"} u.prenom, u.nom, u.couleur, u.admin, u.modo, u.banni, u.muet, u.vu, u.created, (SELECT COUNT(*) FROM sanctions s WHERE s.user_id = u.id AND s.type = 'avertir') AS avertis, (SELECT COUNT(*) FROM courses c WHERE c.user_id = u.id) AS cours, (SELECT COALESCE(SUM(points),0) FROM xp_log x WHERE x.user_id = u.id) AS xp FROM users u ORDER BY u.created DESC LIMIT 500`).map((u) => ({ ...u, enligne: enLigne().includes(u.id) })),
      reports: reports.map((r) => ({ ...r, ...contexte(r) })), jours, reglages, moi: { admin: !!user.admin },
    };
  };
  modo['GET /admin/users/:id'] = ({ user, p }) => {
    const u = personne(p.id);
    const l = (q) => db.all(q, u.id);
    return {
      personne: { id: u.id, prenom: u.prenom, nom: u.nom, couleur: u.couleur, bio: u.bio, annee: u.annee, filiere: u.filiere, email: user.admin ? u.email : '', admin: !!u.admin, modo: !!u.modo, banni: u.banni, muet: u.muet, vu: u.vu, created: u.created, enligne: enLigne().includes(u.id) },
      sanctions: l('SELECT id, type, raison, jusqua, par, created FROM sanctions WHERE user_id = ? ORDER BY id DESC LIMIT 50'),
      classes: l('SELECT c.id, c.name FROM members m JOIN classes c ON c.id = m.class_id WHERE m.user_id = ?'),
      nombres: { cours: l('SELECT COUNT(*) n FROM courses WHERE user_id = ?')[0].n, messages: l('SELECT COUNT(*) n FROM messages WHERE user_id = ?')[0].n, commentaires: l('SELECT COUNT(*) n FROM comments WHERE user_id = ?')[0].n, appareils: l('SELECT COUNT(*) n FROM sessions WHERE user_id = ?')[0].n, signalements: l("SELECT COUNT(*) n FROM reports r WHERE (r.kind = 'personne' AND r.target = ?1) OR (r.kind = 'message' AND EXISTS(SELECT 1 FROM messages m WHERE m.id = r.target AND m.user_id = ?1)) OR (r.kind = 'commentaire' AND EXISTS(SELECT 1 FROM comments k WHERE k.id = r.target AND k.user_id = ?1)) OR (r.kind = 'cours' AND EXISTS(SELECT 1 FROM courses c WHERE c.id = r.target AND c.user_id = ?1))")[0].n },
    };
  };
  modo['POST /admin/users/:id/sanction'] = ({ user, p, body }) => {
    const type = oneOf(body.type, ['avertir', 'muet', 'bannir', 'lever'], 'Sanction');
    if (type === 'bannir' && !user.admin) fail(403, 'Seul un admin peut suspendre un compte.');
    const u = cible(p.id, user);
    const raison = str(body.raison, 'Raison', { min: type === 'lever' ? 0 : 3, max: 300 });
    if (type === 'lever') {
      db.run('UPDATE users SET banni = 0, muet = 0 WHERE id = ?', u.id);
      noter(user, 'a levé la sanction de', nom(u), '', u.id);
      notify(u.id, 'signalement', 'Sanction levée', 'Tu peux de nouveau tout faire.', '');
      push(u.id, 'moderation');
      return {};
    }
    const h = Number(body.heures);
    if (type !== 'avertir' && (!Number.isInteger(h) || h < 0 || h > 24 * 366)) fail(400, 'Durée invalide.');
    if (type === 'muet' && !user.admin && (h === 0 || h > 24 * 30)) fail(403, 'Un modérateur peut couper la parole 30 jours au maximum.');
    const jusqua = type === 'avertir' ? 0 : h ? now() + h * 3600e3 : TOUJOURS;
    db.run('INSERT INTO sanctions (user_id,type,raison,jusqua,par,created) VALUES (?,?,?,?,?,?)', u.id, type, raison, jusqua, nom(user), now());
    if (type === 'muet') db.run('UPDATE users SET muet = ? WHERE id = ?', jusqua, u.id);
    if (type === 'bannir') { db.run('UPDATE users SET banni = ? WHERE id = ?', jusqua, u.id); db.run('DELETE FROM sessions WHERE user_id = ?', u.id); coupe(u.id); } else push(u.id, 'moderation');
    noter(user, { avertir: 'a averti', muet: 'a coupé la parole à', bannir: 'a suspendu' }[type], nom(u), `${raison}${jusqua ? ` (${fin(jusqua)})` : ''}`, u.id);
    return {};
  };
  modo['POST /admin/users/:id/deconnecter'] = ({ user, p }) => { const u = cible(p.id, user); db.run('DELETE FROM sessions WHERE user_id = ?', u.id); coupe(u.id); noter(user, 'a déconnecté', nom(u), '', u.id); return {}; };
  modo['POST /admin/users/:id/nom'] = ({ user, p, body }) => {
    const u = cible(p.id, user);
    db.run('UPDATE users SET prenom = ?, nom = ?, bio = ? WHERE id = ?', str(body.prenom, 'Prénom', { min: 1, max: 40 }), str(body.nom, 'Nom', { min: 1, max: 40 }), str(body.bio, 'Présentation', { max: 300, multi: true }), u.id);
    noter(user, 'a changé le profil de', nom(u), `devenu ${body.prenom} ${body.nom}`, u.id);
    push(u.id, 'moderation');
    return {};
  };
  modo['POST /admin/users/:id/vider'] = ({ user, p }) => {
    const u = cible(p.id, user);
    const m = db.all('SELECT * FROM messages WHERE user_id = ?', u.id);
    const k = db.all('SELECT DISTINCT course_id FROM comments WHERE user_id = ?', u.id);
    db.tx(() => {
      for (const [kind, t] of [['message', 'messages'], ['commentaire', 'comments']]) db.run(`DELETE FROM reports WHERE kind = ? AND target IN (SELECT CAST(id AS TEXT) FROM ${t} WHERE user_id = ?)`, kind, u.id);
      db.run('DELETE FROM messages WHERE user_id = ?', u.id);
      db.run('DELETE FROM comments WHERE user_id = ?', u.id);
    });
    for (const c of new Set(m.map((x) => x.class_id))) pushClass(c, 'messages-revus', { class_id: c });
    for (const c of k) pushCourse(lire('cours', c.course_id), 'commentaire', { course_id: c.course_id });
    noter(user, 'a effacé les messages de', nom(u), `${m.length} messages et leurs commentaires`, u.id);
    return { n: m.length };
  };
  modo['DELETE /admin/reports/:id'] = ({ user, p, url }) => {
    const r = db.get('SELECT * FROM reports WHERE id = ?', p.id) || fail(404, 'Signalement introuvable.');
    const x = TABLES[r.kind] ? lire(r.kind, r.target) : null;
    if (url.searchParams.has('contenu')) {
      if (x) effacer(r.kind, x);
      noter(user, 'a supprimé', r.excerpt, r.reason, x?.user_id || '');
    } else {
      if (x?.masque) masque(r.kind, x, false);
      noter(user, 'a classé sans suite', r.excerpt, r.reason, x?.user_id || '');
    }
    db.run('DELETE FROM reports WHERE kind = ? AND target = ?', r.kind, r.target);
    return {};
  };
  modo['POST /admin/contenus/:type/:id/:action'] = ({ user, p }) => {
    oneOf(p.type, Object.keys(TABLES), 'Type');
    oneOf(p.action, ['masquer', 'montrer'], 'Action');
    const x = lire(p.type, p.id) || fail(404, 'Ce contenu n’existe plus.');
    masque(p.type, x, p.action === 'masquer');
    noter(user, p.action === 'masquer' ? 'a caché' : 'a remis', extrait(p.type, x), '', x.user_id);
    return {};
  };
  modo['DELETE /admin/contenus/:type/:id'] = ({ user, p }) => {
    if (p.type === 'fichier') {
      const f = db.get('SELECT f.*, c.user_id FROM files f JOIN courses c ON c.id = f.course_id WHERE f.id = ?', p.id) || fail(404, 'Ce fichier n’existe plus.');
      db.run('DELETE FROM files WHERE id = ?', f.id);
      removeFiles([f.id]);
      noter(user, 'a supprimé le fichier', f.name, '', f.user_id);
      return {};
    }
    if (p.type === 'partage') {
      const x = db.get('SELECT * FROM partages WHERE id = ?', p.id) || fail(404, 'Ce partage n’existe plus.');
      db.run('DELETE FROM partages WHERE id = ?', x.id);
      pushClass(x.class_id, 'partages', { class_id: x.class_id });
      noter(user, 'a supprimé le partage', x.titre, '', x.user_id);
      return {};
    }
    oneOf(p.type, Object.keys(TABLES), 'Type');
    const x = lire(p.type, p.id) || fail(404, 'Ce contenu n’existe plus.');
    effacer(p.type, x);
    noter(user, 'a supprimé', extrait(p.type, x), '', x.user_id);
    return {};
  };
  // Les cours privés ne sortent jamais d'ici : personne ne les voit à part leur auteur.
  const A = 'u.id AS uid, u.prenom, u.nom, u.couleur FROM';
  const LISTES = {
    message: [`SELECT x.id, x.text AS texte, x.masque, x.created, c.name AS lieu, ${A} messages x JOIN users u ON u.id = x.user_id JOIN classes c ON c.id = x.class_id`, 'x.text'],
    commentaire: [`SELECT x.id, x.text AS texte, x.masque, x.created, c.title AS lieu, c.id AS cours, ${A} comments x JOIN users u ON u.id = x.user_id JOIN courses c ON c.id = x.course_id AND c.visibility <> 'prive'`, 'x.text'],
    cours: [`SELECT x.id, x.title AS texte, x.masque, x.created, CASE x.visibility WHEN 'public' THEN 'Public' ELSE 'Classe' END AS lieu, x.id AS cours, ${A} (SELECT * FROM courses WHERE visibility <> 'prive') x JOIN users u ON u.id = x.user_id`, "x.title || ' ' || x.description || ' ' || x.content"],
    fichier: [`SELECT x.id, x.name AS texte, 0 AS masque, c.updated AS created, c.title AS lieu, c.id AS cours, ${A} files x JOIN courses c ON c.id = x.course_id AND c.visibility <> 'prive' JOIN users u ON u.id = c.user_id`, 'x.name'],
    partage: [`SELECT x.id, x.titre AS texte, 0 AS masque, x.created, c.name AS lieu, ${A} partages x JOIN users u ON u.id = x.user_id JOIN classes c ON c.id = x.class_id`, "x.titre || ' ' || x.json"],
  };
  modo['GET /admin/contenus'] = ({ user, url }) => {
    const type = oneOf(url.searchParams.get('type'), Object.keys(LISTES), 'Type');
    const q = str(url.searchParams.get('q'), 'Recherche', { max: 80 });
    const qui = url.searchParams.get('qui') || null;
    const [sel, champ] = LISTES[type];
    if (type === 'message' && !db.get("SELECT 1 FROM journal WHERE par = ? AND action = 'a consulté' AND created > ?", user.id, now() - 3600e3)) noter(user, 'a consulté', 'les messages des classes');
    return { contenus: db.all(`SELECT * FROM (${sel} WHERE instr(lower(${champ}), lower(?1)) > 0 AND (?2 IS NULL OR u.id = ?2)) ORDER BY created DESC LIMIT 150`, q, qui) };
  };

  // ── classes ──
  const classe = (id) => db.get('SELECT * FROM classes WHERE id = ?', id) || fail(404, 'Classe introuvable.');
  modo['GET /admin/classes'] = () => ({ classes: db.all('SELECT c.id, c.name, c.created, u.prenom, u.nom, (SELECT COUNT(*) FROM members m WHERE m.class_id = c.id) AS membres, (SELECT COUNT(*) FROM messages m WHERE m.class_id = c.id) AS messages FROM classes c JOIN users u ON u.id = c.creator_id ORDER BY c.created DESC LIMIT 300') });
  modo['GET /admin/classes/:id'] = ({ p }) => { const c = classe(p.id); return { classe: { id: c.id, name: c.name, creator: c.creator_id }, membres: db.all('SELECT u.id, u.prenom, u.nom, u.couleur FROM members m JOIN users u ON u.id = m.user_id WHERE m.class_id = ? ORDER BY u.prenom COLLATE NOCASE', c.id) }; };
  modo['PATCH /admin/classes/:id'] = ({ user, p, body }) => {
    const c = classe(p.id);
    if (body.name !== undefined) { const v = str(body.name, 'Nom de la classe', { min: 1, max: 50 }); db.run('UPDATE classes SET name = ? WHERE id = ?', v, c.id); noter(user, 'a renommé la classe', c.name, `devenue ${v}`); }
    if (body.code) { db.run('UPDATE classes SET code = ? WHERE id = ?', newCode(), c.id); noter(user, 'a changé le code de', c.name); }
    if (body.creator) {
      const m = db.get('SELECT u.* FROM members m JOIN users u ON u.id = m.user_id WHERE m.class_id = ? AND u.id = ?', c.id, String(body.creator)) || fail(404, 'Cette personne n’est plus dans la classe.');
      db.run('UPDATE classes SET creator_id = ? WHERE id = ?', m.id, c.id);
      noter(user, 'a confié la classe', c.name, `à ${nom(m)}`, m.id);
    }
    pushClass(c.id, 'classes');
    return {};
  };
  modo['DELETE /admin/classes/:id/membres/:uid'] = ({ user, p }) => {
    const c = classe(p.id);
    const u = cible(p.uid, user);
    if (u.id === c.creator_id) fail(400, 'Confie d’abord la classe à quelqu’un d’autre.');
    if (!db.run('DELETE FROM members WHERE class_id = ? AND user_id = ?', c.id, u.id).changes) fail(404, 'Cette personne n’est plus dans la classe.');
    noter(user, 'a retiré d’une classe', nom(u), c.name, u.id);
    notify(u.id, 'classe', 'Tu as été retiré d’une classe', `Tu ne fais plus partie de « ${c.name} ».`, '/classes');
    push(u.id, 'classes'); push(u.id, 'cours');
    pushClass(c.id, 'classes');
    return {};
  };
  modo['DELETE /admin/classes/:id'] = ({ user, p }) => {
    if (!user.admin) fail(403, 'Seul un admin peut supprimer une classe.');
    const c = classe(p.id);
    const l = db.all('SELECT user_id FROM members WHERE class_id = ?', c.id).map((m) => m.user_id);
    db.tx(() => { db.run("UPDATE courses SET visibility = 'prive', class_id = NULL WHERE class_id = ?", c.id); db.run('DELETE FROM classes WHERE id = ?', c.id); });
    for (const id of l) { notify(id, 'classe', 'Classe supprimée', `« ${c.name} » a été supprimée par la modération.`, '/classes'); push(id, 'classes'); push(id, 'cours'); }
    noter(user, 'a supprimé la classe', c.name);
    return {};
  };
  modo['GET /admin/journal'] = ({ url }) => {
    const avant = Number(url.searchParams.get('avant')) || Number.MAX_SAFE_INTEGER;
    const qui = url.searchParams.get('qui') || null;
    return { journal: db.all('SELECT * FROM journal WHERE id < ?1 AND (?2 IS NULL OR personne = ?2) ORDER BY id DESC LIMIT 60', avant, qui) };
  };

  // ══ Admins seulement ══
  admin['PATCH /admin/reglages'] = ({ user, body }) => {
    const v = {};
    if ('mots' in body) { if (!Array.isArray(body.mots) || body.mots.length > 500) fail(400, '500 mots maximum.'); v.mots = [...new Set(body.mots.map((m) => str(m, 'Mot', { max: 60 })).filter(Boolean))]; }
    if ('filtre' in body) v.filtre = oneOf(body.filtre, ['non', 'masquer', 'bloquer', 'signaler'], 'Filtre');
    if ('seuil' in body) v.seuil = oneOf(body.seuil, [0, 2, 3, 5, 10], 'Seuil');
    if ('lent' in body) v.lent = oneOf(body.lent, [0, 5, 15, 30, 60, 300], 'Mode lent');
    for (const k of ['inscriptions', 'lecture', 'liens']) if (k in body) v[k] = body[k] === true;
    if ('annonce' in body) { const t = str(body.annonce?.texte, 'Annonce', { max: 300 }); v.annonce = t ? { id: now(), texte: t, ton: body.annonce.ton === 'attention' ? 'attention' : 'info' } : null; }
    for (const [k, x] of Object.entries(v)) { regler(k, x); noter(user, 'a changé un réglage', { mots: 'Mots interdits', filtre: 'Filtre de mots', seuil: 'Masquage automatique', lent: 'Mode lent', inscriptions: 'Inscriptions', lecture: 'Lecture seule', liens: 'Liens', annonce: 'Annonce' }[k], k === 'mots' ? `${x.length} mots` : k === 'annonce' ? x?.texte || 'retirée' : typeof x === 'boolean' ? (x ? 'oui' : 'non') : String(x)); }
    if ('annonce' in v || 'lecture' in v) pushAll('moderation', {});
    return { reglages };
  };
  routes['POST /me/avertissements'] = ({ user }) => { db.run('UPDATE sanctions SET lu = 1 WHERE user_id = ?', user.id); return {}; };

  /** Ce que chacun sait de sa propre situation. */
  const pourMoi = (u) => ({
    modo: !!u.modo, muet: u.muet > now() ? u.muet : 0, muetFin: u.muet > now() ? fin(u.muet) : '', annonce: reglages.annonce, lecture: reglages.lecture,
    avertissements: db.all("SELECT id, type, raison, jusqua FROM sanctions WHERE user_id = ? AND lu = 0 AND type IN ('avertir','muet') ORDER BY id", u.id),
  });
  return { staff, reglages, noter, nom, banni, refus, controler, texte, alerter, prevenir, signale, pourMoi, cible };
}
