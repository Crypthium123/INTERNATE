// API d'Internate. Chaque route : 'MÉTHODE /chemin/:param' -> (ctx) => réponse JSON.
import { createWriteStream, createReadStream, existsSync } from 'node:fs';
import { unlink } from 'node:fs/promises';
import { join } from 'node:path';
import { uid, code, hash, verify, DUMMY, createSession, CLEAR, sessionUser, dropSession, dropOtherSessions, limiter } from './auth.js';
import { dayKey } from './db.js';
import { createClassroom } from './classe.js';
import { createModeration } from './moderation.js';
import { chercherVideos, resumeWiki } from './web.js';
import { MATIERES, FILIERES, ANNEES, specialites, accorde, XP, XP_CLIENT, niveau, FICHIERS, FICHIER_MAX, FICHIERS_PAR_COURS, APERCU } from '../src/data/referentiel.js';

export class ApiError extends Error { constructor(status, message) { super(message); this.status = status; } }
const fail = (status, message) => { throw new ApiError(status, message); };

// ── validation ──
const CTRL = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f‪-‮⁦-⁩]/g;
function str(v, label, { min = 0, max = 200, multi = false } = {}) {
  if (v === undefined || v === null) v = '';
  if (typeof v !== 'string') fail(400, `${label} : valeur invalide.`);
  v = v.replace(CTRL, '').replace(/\r\n?/g, '\n').trim();
  if (!multi) v = v.replace(/\s+/g, ' ');
  if (v.length < min) fail(400, min === 1 ? `${label} : à remplir.` : `${label} : ${min} caractères minimum.`);
  if (v.length > max) fail(400, `${label} : ${max} caractères maximum.`);
  return v;
}
const oneOf = (v, list, label) => (list.includes(v) ? v : fail(400, `${label} : choix invalide.`));
const email = (v) => {
  const e = str(v, 'Email', { max: 120 }).toLowerCase();
  return /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}$/.test(e) ? e : fail(400, 'Adresse email invalide.');
};
const password = (v) => (typeof v === 'string' && v.length >= 8 && v.length <= 200 ? v : fail(400, 'Le mot de passe doit faire au moins 8 caractères.'));
// Les mots de passe que tout le monde essaie en premier.
const FAIBLES = new Set(['password', 'motdepasse', 'azertyui', 'azertyuiop', 'qwertyui', 'qwertyuiop', 'internate', 'iloveyou', 'jetaime', 'doudou', 'soleil', 'bonjour', 'football', 'marseille', 'loulou', 'chouchou', 'abcdefgh', 'abcd1234', 'azerty123', 'password1', 'motdepasse123', '1q2w3e4r', 'aaaaaaaa']);
const nouveau = (v) => {
  const s = password(v);
  const l = s.toLowerCase();
  if (FAIBLES.has(l) || /^(.)\1+$/.test(l) || '01234567890123456789'.includes(l) || '98765432109876543210'.includes(l)) fail(400, 'Ce mot de passe est trop facile à deviner. Mélange des mots, des chiffres et des signes.');
  return s;
};
function link(v) {
  const s = str(v, 'Lien', { max: 500 });
  if (!s) return '';
  let u;
  try { u = new URL(s); } catch { fail(400, 'Le lien doit être une adresse complète, commençant par https://'); }
  if (!['https:', 'http:'].includes(u.protocol)) fail(400, 'Le lien doit commencer par https://');
  return u.href;
}

/**
 * enLigne : { admin } quand le site est publié sur Internet derrière un hébergeur en HTTPS.
 * Seul l'email `admin` peut devenir administrateur à l'inscription (sinon, le premier inscrit le serait).
 */
export function createApi(db, { enLigne = null } = {}) {
  const now = () => Date.now();

  // ── temps réel (Server-Sent Events) ──
  const streams = new Map();
  const push = (userId, type, data = {}) => { for (const res of streams.get(userId) || []) if (!res.writableEnded) res.write(`event: ${type}\ndata: ${JSON.stringify(data)}\n\n`); };
  /** Coupe les flux d'une personne : ses appareils encore autorisés se reconnectent tout seuls. */
  const closeStreams = (userId) => { for (const r of streams.get(userId) || []) r.end(); streams.delete(userId); };
  const pushClass = (classId, type, data) => { for (const m of db.all('SELECT user_id FROM members WHERE class_id = ?', classId)) push(m.user_id, type, data); };
  const pushAll = (type, data) => { for (const id of streams.keys()) push(id, type, data); };
  const ping = setInterval(() => { for (const set of streams.values()) for (const r of set) if (!r.writableEnded) r.write(': ping\n\n'); }, 25000);
  ping.unref();

  const loginFails = limiter(8, 10 * 60e3);
  const signups = limiter(10, 60 * 60e3); // inscriptions par adresse et par heure
  const chatRate = limiter(5, 6e3);
  const commentRate = limiter(6, 30e3);

  // ── aides ──
  const isMember = (classId, userId) => !!db.get('SELECT 1 FROM members WHERE class_id = ? AND user_id = ?', classId, userId);
  const classFor = (id, user) => { const c = db.get('SELECT * FROM classes WHERE id = ?', id); if (!c || !isMember(id, user.id)) fail(404, 'Classe introuvable.'); return c; };
  const ownClass = (id, user) => { const c = classFor(id, user); if (c.creator_id !== user.id) fail(403, 'Seul le créateur de la classe peut faire ça.'); return c; };
  const canSee = (c, u) => c.user_id === u.id || (!c.masque && (c.visibility === 'public' || (c.visibility === 'classe' && c.class_id && isMember(c.class_id, u.id))));
  const courseFor = (id, user, edit = false) => {
    const c = db.get('SELECT * FROM courses WHERE id = ?', id);
    if (!c || !(canSee(c, user) || (mod.staff(user) && c.visibility !== 'prive'))) fail(404, 'Ce cours est introuvable ou ne t’est pas accessible.');
    if (edit && c.user_id !== user.id) fail(403, 'Tu ne peux modifier que tes propres cours.');
    return c;
  };
  /** Chacun choisit dans ses paramètres les notifications qu'il reçoit. */
  const refuse = (userId, type) => { const r = db.get("SELECT json FROM store WHERE user_id = ? AND key = 'prefs'", userId); try { return JSON.parse(r.json).notifs[type] === false; } catch { return false; } };
  const notify = (userId, type, title, body, url = '') => {
    if (type !== 'signalement' && refuse(userId, type)) return;
    db.run('INSERT INTO notifications (user_id,type,title,body,url,created) VALUES (?,?,?,?,?,?)', userId, type, title, body.slice(0, 160), url, now());
    db.run('DELETE FROM notifications WHERE user_id = ? AND id NOT IN (SELECT id FROM notifications WHERE user_id = ? ORDER BY id DESC LIMIT 100)', userId, userId);
    push(userId, 'notification', { type, title, body });
  };
  const xpTotal = (id) => db.get('SELECT COALESCE(SUM(points),0) n FROM xp_log WHERE user_id = ?', id).n;
  function stats(userId) {
    const xp = xpTotal(userId);
    const days = db.all('SELECT day, SUM(points) n FROM xp_log WHERE user_id = ? GROUP BY day ORDER BY day DESC LIMIT 400', userId);
    const set = new Set(days.map((d) => d.day));
    const d = new Date();
    if (!set.has(dayKey(d))) d.setDate(d.getDate() - 1); // la série tient tant que la journée n'est pas finie
    let streak = 0;
    while (set.has(dayKey(d))) { streak++; d.setDate(d.getDate() - 1); }
    const week = [];
    for (let i = 6; i >= 0; i--) {
      const x = new Date();
      x.setDate(x.getDate() - i);
      const k = dayKey(x);
      week.push({ day: k, xp: days.find((y) => y.day === k)?.n || 0 });
    }
    return { xp, niveau: niveau(xp), streak, actif: set.has(dayKey()), week, jours: set.size };
  }
  /** Attribue de l'XP une seule fois par référence, dans la limite quotidienne. */
  function award(userId, action, ref) {
    const rule = XP[action];
    const day = dayKey();
    if (db.get('SELECT COUNT(*) n FROM xp_log WHERE user_id = ? AND action = ? AND day = ?', userId, action, day).n >= rule.max) return 0;
    const before = niveau(xpTotal(userId));
    if (!db.run('INSERT OR IGNORE INTO xp_log VALUES (?,?,?,?,?)', userId, action, ref, day, rule.points).changes) return 0;
    const after = niveau(xpTotal(userId));
    if (after > before) notify(userId, 'niveau', `Niveau ${after} atteint`, `Tu passes au niveau ${after}. Continue comme ça !`, '/tableau-de-bord');
    push(userId, 'xp', { points: rule.points });
    return rule.points;
  }
  const me = (u) => ({
    id: u.id, prenom: u.prenom, nom: u.nom, couleur: u.couleur, email: u.email, bio: u.bio, filiere: u.filiere, annee: u.annee, admin: !!u.admin, created: u.created, stats: stats(u.id),
    unread: db.get('SELECT COUNT(*) n FROM notifications WHERE user_id = ? AND read = 0', u.id).n, ...mod.pourMoi(u),
  });
  const AUTHOR = "json_object('id', u.id, 'prenom', u.prenom, 'nom', u.nom, 'couleur', u.couleur) AS author";
  const withAuthor = (r) => ({ ...r, author: JSON.parse(r.author) });
  const COURSE = `SELECT c.id, c.user_id, c.title, c.filiere, c.annee, c.specialite, c.matiere, c.visibility, c.class_id, c.description, c.link, c.masque, c.created, c.updated,
    length(c.content) AS taille, (SELECT name FROM classes k WHERE k.id = c.class_id) AS class_name,
    (SELECT COUNT(*) FROM comments x WHERE x.course_id = c.id) AS comments, (SELECT COUNT(*) FROM files f WHERE f.course_id = c.id) AS files,
    EXISTS(SELECT 1 FROM progress p WHERE p.course_id = c.id AND p.user_id = ?1) AS done, ${AUTHOR}
    FROM courses c JOIN users u ON u.id = c.user_id`;
  const VISIBLE = "(c.user_id = ?1 OR (c.masque = 0 AND (c.visibility = 'public' OR (c.visibility = 'classe' AND EXISTS(SELECT 1 FROM members m WHERE m.class_id = c.class_id AND m.user_id = ?1)))))";
  const courseOut = (r) => ({ ...withAuthor(r), done: !!r.done });
  function readCourse(b, user, before) {
    const filiere = oneOf(b.filiere, Object.keys(FILIERES), 'Filière');
    const annee = oneOf(b.annee, Object.keys(ANNEES), 'Année');
    if (!accorde(annee, filiere)) fail(400, 'Cette filière ne va pas avec cette année.');
    const visibility = oneOf(b.visibility, ['public', 'classe', 'prive'], 'Visibilité');
    let classId = null;
    if (visibility === 'classe') {
      classId = str(b.class_id, 'Classe', { min: 1 });
      // On peut garder la classe d'origine même après l'avoir quittée, pas en viser une autre.
      if (!isMember(classId, user.id) && before?.class_id !== classId) fail(403, 'Tu ne fais pas partie de cette classe.');
    }
    return [str(b.title, 'Titre', { min: 1, max: 100 }), filiere, annee, b.specialite ? oneOf(b.specialite, specialites(filiere, annee), 'Spécialité') : '', oneOf(b.matiere, MATIERES.map((m) => m.id), 'Matière'),
      visibility, classId, str(b.description, 'Description', { max: 300 }), str(b.content, 'Contenu', { max: 60000, multi: true }), link(b.link)];
  }
  const removeFiles = (ids) => { for (const f of ids) unlink(join(db.files, f)).catch(() => {}); };
  const newCode = () => { for (;;) { const c = code(6); if (!db.get('SELECT 1 FROM classes WHERE code = ?', c)) return c; } };
  /** Prévient toutes les personnes qui voient ce cours. */
  const pushCourse = (c, type, data) => {
    if (c.visibility === 'public') pushAll(type, data);
    else if (c.visibility === 'classe' && c.class_id) pushClass(c.class_id, type, data);
    else push(c.user_id, type, data);
  };

  function classOut(c, user) {
    return {
      id: c.id, name: c.name, code: c.code, creator: c.creator_id === user.id, created: c.created,
      members: db.get('SELECT COUNT(*) n FROM members WHERE class_id = ?', c.id).n,
      courses: db.get("SELECT COUNT(*) n FROM courses WHERE class_id = ? AND visibility = 'classe'", c.id).n,
      unread: db.get('SELECT COUNT(*) n FROM messages m JOIN members k ON k.class_id = m.class_id AND k.user_id = ? WHERE m.class_id = ? AND m.id > k.seen AND m.user_id <> ?', user.id, c.id, user.id).n,
    };
  }
  const voile = (r) => { const { masque, ...x } = withAuthor(r); return masque ? { ...x, text: 'Masqué par la modération.', masque: true } : x; };
  const msgOut = (id) => voile(db.get(`SELECT m.id, m.class_id, m.text, m.masque, m.created, ${AUTHOR} FROM messages m JOIN users u ON u.id = m.user_id WHERE m.id = ?`, id));
  const commentOut = (id) => voile(db.get(`SELECT k.id, k.course_id, k.text, k.masque, k.created, ${AUTHOR} FROM comments k JOIN users u ON u.id = k.user_id WHERE k.id = ?`, id));

  // ── suppression de compte : les fichiers et les classes suivent ──
  function deleteUser(id) {
    const files = db.all('SELECT f.id FROM files f JOIN courses c ON c.id = f.course_id WHERE c.user_id = ?', id).map((f) => f.id);
    const touched = db.all('SELECT DISTINCT m.user_id FROM members m JOIN classes c ON c.id = m.class_id WHERE c.creator_id = ?', id).map((r) => r.user_id);
    db.tx(() => {
      // Une classe ne disparaît pas avec son créateur : elle passe au plus ancien membre restant.
      for (const c of db.all('SELECT id FROM classes WHERE creator_id = ?', id)) {
        const heir = db.get('SELECT user_id FROM members WHERE class_id = ? AND user_id <> ? ORDER BY joined LIMIT 1', c.id, id);
        if (heir) db.run('UPDATE classes SET creator_id = ? WHERE id = ?', heir.user_id, c.id);
        else db.run("UPDATE courses SET visibility = 'prive', class_id = NULL WHERE class_id = ?", c.id);
      }
      db.run('DELETE FROM users WHERE id = ?', id);
      if (!db.get('SELECT 1 FROM users WHERE admin = 1')) db.run('UPDATE users SET admin = 1 WHERE id = (SELECT id FROM users ORDER BY created LIMIT 1)');
    });
    removeFiles(files);
    closeStreams(id);
    for (const t of touched) push(t, 'classes');
    pushAll('cours');
  }

  const open = {}; // routes sans connexion
  const routes = {}; // routes avec connexion
  const modo = {}; // routes des modérateurs
  const admin = {}; // routes administrateur
  const mod = createModeration({ db, fail, str, oneOf, notify, push, pushAll, pushClass, pushCourse, now, coupe: closeStreams, enLigne: () => [...streams.keys()], deleteCourse, deleteMessage, removeFiles, newCode, modo, admin, routes });

  // ══ Compte ══
  open['GET /me'] = ({ user }) => ({ user: user ? me(user) : null });
  // Le web pour apprendre : vidéos YouTube en français et résumé Wikipédia. Seul le sujet tapé part sur Internet.
  const webRate = limiter(40, 60e3);
  const web = (fn) => async ({ url, ip }) => {
    const q = str(url.searchParams.get('q'), 'Sujet', { min: 2, max: 120 });
    if (webRate.blocked(ip)) fail(429, 'Trop de recherches d’un coup. Attends une minute.');
    webRate.hit(ip);
    try { return await fn(q); } catch (e) { if (e instanceof ApiError) throw e; fail(502, 'Internet ne répond pas. Vérifie ta connexion, puis réessaie.'); }
  };
  open['GET /web/videos'] = web(async (q) => ({ videos: await chercherVideos(q) }));
  open['GET /web/wiki'] = web(async (q) => ({ wiki: await resumeWiki(q) }));
  open['GET /stats'] = () => ({
    users: db.get('SELECT COUNT(*) n FROM users').n, courses: db.get('SELECT COUNT(*) n FROM courses').n, classes: db.get('SELECT COUNT(*) n FROM classes').n,
  });
  open['POST /auth/register'] = async ({ body, setCookie, ip }) => {
    // En local (127.0.0.1), seule la personne devant l'ordinateur s'inscrit : la limite vise le mode réseau.
    const distant = !/^(::1|127\.|::ffff:127\.)/.test(ip || '');
    if (distant && signups.blocked(ip)) fail(429, 'Trop d’inscriptions depuis cet appareil. Réessaie dans une heure.');
    const prenom = str(body.prenom, 'Prénom', { min: 1, max: 40 });
    const nom = str(body.nom, 'Nom', { min: 1, max: 40 });
    const mail = email(body.email);
    const motDePasse = nouveau(body.password);
    if (db.get('SELECT 1 FROM users WHERE email = ?', mail)) fail(409, 'Un compte existe déjà avec cet email. Connecte-toi plutôt.');
    if (distant) signups.hit(ip);
    const pass = await hash(motDePasse);
    const recovery = code(12);
    const rec = await hash(recovery);
    if (db.get('SELECT 1 FROM users WHERE email = ?', mail)) fail(409, 'Un compte existe déjà avec cet email. Connecte-toi plutôt.');
    const id = uid();
    const first = enLigne ? !!enLigne.admin && mail === enLigne.admin && !db.get('SELECT 1 FROM users WHERE admin = 1') : !db.get('SELECT 1 FROM users');
    if (!first && !mod.reglages.inscriptions && !(enLigne && !db.get('SELECT 1 FROM users'))) fail(403, 'Les inscriptions sont fermées pour le moment.');
    db.run('INSERT INTO users (id,email,pass,recovery,prenom,nom,couleur,admin,created) VALUES (?,?,?,?,?,?,?,?,?)', id, mail, pass, rec, prenom, nom, Math.floor(Math.random() * 6), first ? 1 : 0, now());
    award(id, 'inscription', 'x');
    setCookie(createSession(db, id));
    return { user: me(db.get('SELECT * FROM users WHERE id = ?', id)), recovery };
  };
  open['POST /auth/login'] = async ({ body, setCookie, ip }) => {
    const mail = String(body.email || '').trim().toLowerCase();
    const key = `${ip}|${mail}`;
    if (loginFails.blocked(key)) fail(429, 'Trop de tentatives. Réessaie dans quelques minutes.');
    const u = db.get('SELECT * FROM users WHERE email = ?', mail);
    const ok = await verify(String(body.password || ''), u?.pass || DUMMY);
    if (!u || !ok) { loginFails.hit(key); fail(401, 'Email ou mot de passe incorrect.'); }
    loginFails.reset(key);
    if (mod.banni(u)) fail(403, mod.refus(u));
    setCookie(createSession(db, u.id));
    return { user: me(u) };
  };
  open['POST /auth/logout'] = ({ req, setCookie }) => { dropSession(db, req); setCookie(CLEAR); return {}; };
  open['POST /auth/reset'] = async ({ body, setCookie, ip }) => {
    const mail = String(body.email || '').trim().toLowerCase();
    const key = `r|${ip}|${mail}`;
    if (loginFails.blocked(key)) fail(429, 'Trop de tentatives. Réessaie dans quelques minutes.');
    const pass = nouveau(body.password);
    const u = db.get('SELECT * FROM users WHERE email = ?', mail);
    const ok = await verify(String(body.recovery || '').toUpperCase().replace(/[^A-Z0-9]/g, ''), u?.recovery || DUMMY);
    if (!u || !ok) { loginFails.hit(key); fail(401, 'Email ou code de secours incorrect.'); }
    loginFails.reset(key);
    if (mod.banni(u)) fail(403, mod.refus(u));
    const recovery = code(12);
    db.run('UPDATE users SET pass = ?, recovery = ? WHERE id = ?', await hash(pass), await hash(recovery), u.id);
    db.run('DELETE FROM sessions WHERE user_id = ?', u.id);
    closeStreams(u.id);
    setCookie(createSession(db, u.id));
    return { user: me(u), recovery };
  };
  routes['PATCH /me'] = ({ user, body }) => {
    const annee = body.annee ? oneOf(body.annee, Object.keys(ANNEES), 'Année') : '';
    const filiere = body.filiere ? oneOf(body.filiere, Object.keys(FILIERES), 'Filière') : '';
    if (!accorde(annee, filiere)) fail(400, 'Cette filière ne va pas avec cette année.');
    const couleur = Number.isInteger(body.couleur) && body.couleur >= 0 && body.couleur < 6 ? body.couleur : user.couleur;
    db.run('UPDATE users SET prenom=?, nom=?, bio=?, filiere=?, annee=?, couleur=? WHERE id=?', str(body.prenom, 'Prénom', { min: 1, max: 40 }), str(body.nom, 'Nom', { min: 1, max: 40 }), str(body.bio, 'Présentation', { max: 300, multi: true }), filiere, annee, couleur, user.id);
    return { user: me(db.get('SELECT * FROM users WHERE id = ?', user.id)) };
  };
  async function confirmPassword(user, value, ip) {
    const key = `c|${ip}|${user.id}`;
    if (loginFails.blocked(key)) fail(429, 'Trop de tentatives. Réessaie dans quelques minutes.');
    if (!(await verify(String(value || ''), user.pass))) { loginFails.hit(key); fail(403, 'Mot de passe actuel incorrect.'); }
  }
  routes['POST /me/password'] = async ({ user, body, req, ip }) => {
    const next = nouveau(body.next);
    await confirmPassword(user, body.current, ip);
    db.run('UPDATE users SET pass = ? WHERE id = ?', await hash(next), user.id);
    dropOtherSessions(db, req, user.id);
    closeStreams(user.id);
    return {};
  };
  routes['POST /me/logout-others'] = ({ user, req }) => { dropOtherSessions(db, req, user.id); closeStreams(user.id); return {}; };
  routes['POST /me/recovery'] = async ({ user, body, ip }) => {
    await confirmPassword(user, body.current, ip);
    const recovery = code(12);
    db.run('UPDATE users SET recovery = ? WHERE id = ?', await hash(recovery), user.id);
    return { recovery };
  };
  routes['GET /me/export'] = ({ user }) => ({
    compte: me(user), cours: db.all('SELECT * FROM courses WHERE user_id = ?', user.id), commentaires: db.all('SELECT * FROM comments WHERE user_id = ?', user.id),
    messages: db.all('SELECT * FROM messages WHERE user_id = ?', user.id), classes: db.all('SELECT c.id, c.name, m.joined FROM members m JOIN classes c ON c.id = m.class_id WHERE m.user_id = ?', user.id),
    partages: db.all('SELECT class_id, kind, titre, matiere, date, json, created FROM partages WHERE user_id = ?', user.id).map((x) => ({ ...x, json: JSON.parse(x.json) })), qcm: db.all('SELECT * FROM quiz_results WHERE user_id = ?', user.id), xp: db.all('SELECT action, day, points FROM xp_log WHERE user_id = ?', user.id),
    outils: Object.fromEntries(db.all('SELECT key, json FROM store WHERE user_id = ?', user.id).map((r) => [r.key, JSON.parse(r.json)])),
  });
  routes['POST /me/delete'] = async ({ user, body, setCookie, ip }) => { await confirmPassword(user, body.current, ip); deleteUser(user.id); setCookie(CLEAR); return {}; };
  routes['POST /xp'] = ({ user, body }) => {
    const action = oneOf(body.action, XP_CLIENT, 'Action');
    const ref = action === 'outil' ? `${dayKey()}:${str(body.ref, 'Référence', { min: 1, max: 60 })}` : uid();
    return { points: award(user.id, action, ref), stats: stats(user.id) };
  };
  routes['GET /events'] = ({ user, req, res }) => {
    res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store', Connection: 'keep-alive' });
    res.write('retry: 2000\n\n');
    if (!streams.has(user.id)) streams.set(user.id, new Set());
    const set = streams.get(user.id);
    set.add(res);
    res.on('error', () => {});
    req.on('close', () => { set.delete(res); if (!set.size && streams.get(user.id) === set) streams.delete(user.id); });
    return null;
  };

  // ══ Cours ══
  routes['GET /courses'] = ({ user }) => ({ courses: db.all(`${COURSE} WHERE ${VISIBLE} ORDER BY c.created DESC LIMIT 1000`, user.id).map(courseOut) });
  routes['POST /courses'] = ({ user, body }) => {
    const id = uid();
    const t = now();
    db.run('INSERT INTO courses (id,user_id,title,filiere,annee,specialite,matiere,visibility,class_id,description,content,link,created,updated) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)', id, user.id, ...readCourse(body, user), t, t);
    const c = courseFor(id, user);
    const points = award(user.id, 'cours', id);
    if (c.visibility === 'classe') {
      const k = db.get('SELECT name FROM classes WHERE id = ?', c.class_id);
      for (const m of db.all('SELECT user_id FROM members WHERE class_id = ? AND user_id <> ?', c.class_id, user.id)) notify(m.user_id, 'cours', `Nouveau cours dans ${k.name}`, `${user.prenom} a partagé « ${c.title} »`, `/cours?id=${id}`);
    }
    pushCourse(c, 'cours');
    return { id, points };
  };
  routes['GET /courses/:id'] = ({ user, p }) => {
    const c = courseFor(p.id, user);
    return { course: { ...courseOut(db.get(`${COURSE} WHERE c.id = ?2`, user.id, c.id)), content: c.content, fichiers: db.all('SELECT id, name, size FROM files WHERE course_id = ? ORDER BY name', c.id) } };
  };
  routes['PATCH /courses/:id'] = ({ user, p, body }) => {
    const before = courseFor(p.id, user, true);
    db.run('UPDATE courses SET title=?,filiere=?,annee=?,specialite=?,matiere=?,visibility=?,class_id=?,description=?,content=?,link=?,updated=? WHERE id=?', ...readCourse(body, user, before), now(), p.id);
    pushCourse(before, 'cours');
    pushCourse(courseFor(p.id, user), 'cours');
    return {};
  };
  function deleteCourse(c) {
    const files = db.all('SELECT id FROM files WHERE course_id = ?', c.id).map((f) => f.id);
    db.run('DELETE FROM courses WHERE id = ?', c.id);
    removeFiles(files);
    pushCourse(c, 'cours');
  }
  routes['DELETE /courses/:id'] = ({ user, p }) => {
    const c = courseFor(p.id, user);
    if (c.user_id !== user.id) { if (!mod.staff(user)) fail(403, 'Tu ne peux supprimer que tes propres cours.'); mod.noter(user, 'a supprimé', c.title, '', c.user_id); }
    deleteCourse(c);
    return {};
  };
  routes['PUT /courses/:id/progress'] = ({ user, p, body }) => {
    courseFor(p.id, user);
    if (!body.done) { db.run('DELETE FROM progress WHERE user_id = ? AND course_id = ?', user.id, p.id); return { points: 0 }; }
    db.run('INSERT OR IGNORE INTO progress VALUES (?,?)', user.id, p.id);
    return { points: award(user.id, 'termine', p.id) };
  };
  routes['POST /courses/:id/files'] = async ({ user, p, req, url }) => {
    const c = courseFor(p.id, user, true);
    const name = str(url.searchParams.get('name'), 'Nom du fichier', { min: 1, max: 120 }).replace(/[\\/:*?"<>|]/g, '_');
    const ext = name.split('.').pop().toLowerCase();
    if (!name.includes('.') || !Object.hasOwn(FICHIERS, ext)) fail(415, 'Ce format de fichier n’est pas accepté. Essaie en PDF ou en image.');
    if (Number(req.headers['content-length']) > FICHIER_MAX) fail(413, 'Fichier trop lourd : 25 Mo maximum.');
    if (db.get('SELECT COUNT(*) n FROM files WHERE course_id = ?', c.id).n >= FICHIERS_PAR_COURS) fail(400, `${FICHIERS_PAR_COURS} fichiers maximum par cours.`);
    const id = uid();
    const path = join(db.files, id);
    const out = createWriteStream(path);
    let size = 0;
    try {
      for await (const chunk of req) {
        size += chunk.length;
        if (size > FICHIER_MAX) fail(413, 'Fichier trop lourd : 25 Mo maximum.');
        if (!out.write(chunk)) await new Promise((r) => { out.once('drain', r); });
      }
      await new Promise((r, j) => { out.once('error', j); out.end(r); });
      if (!size) fail(400, 'Ce fichier est vide.');
      courseFor(c.id, user, true); // le cours a pu être supprimé pendant l'envoi
      db.run('INSERT INTO files VALUES (?,?,?,?,?)', id, c.id, name, FICHIERS[ext], size);
    } catch (e) { out.destroy(); await unlink(path).catch(() => {}); throw e; }
    pushCourse(c, 'cours');
    return { file: { id, name, size } };
  };
  routes['DELETE /files/:id'] = ({ user, p }) => {
    const f = db.get('SELECT * FROM files WHERE id = ?', p.id) || fail(404, 'Fichier introuvable.');
    const c = courseFor(f.course_id, user, true);
    db.run('DELETE FROM files WHERE id = ?', f.id);
    removeFiles([f.id]);
    pushCourse(c, 'cours');
    return {};
  };
  routes['GET /files/:id'] = ({ user, p, res, req, url }) => {
    const f = db.get('SELECT * FROM files WHERE id = ?', p.id) || fail(404, 'Fichier introuvable.');
    courseFor(f.course_id, user);
    const path = join(db.files, f.id);
    if (!existsSync(path)) fail(404, 'Fichier introuvable.');
    const inline = APERCU.includes(f.name.split('.').pop().toLowerCase()) && !url.searchParams.has('dl');
    const encoded = encodeURIComponent(f.name).replace(/['()]/g, (ch) => `%${ch.charCodeAt(0).toString(16)}`);
    // Défense en profondeur : un fichier envoyé ne peut jamais exécuter de script sur le site (sauf le lecteur PDF du navigateur).
    const bac = f.mime === 'application/pdf' ? {} : { 'Content-Security-Policy': "default-src 'none'; img-src 'self' data:; media-src 'self'; style-src 'unsafe-inline'; sandbox" };
    res.writeHead(200, { ...bac, 'Cross-Origin-Resource-Policy': 'same-origin', 'Content-Type': f.mime, 'Content-Length': f.size, 'Cache-Control': 'private, no-cache', 'X-Content-Type-Options': 'nosniff', 'Content-Disposition': `${inline ? 'inline' : 'attachment'}; filename*=UTF-8''${encoded}` });
    const s = createReadStream(path);
    s.on('error', () => res.destroy());
    res.on('close', () => s.destroy());
    s.pipe(res);
    return null;
  };
  routes['GET /courses/:id/comments'] = ({ user, p }) => { courseFor(p.id, user); return { comments: db.all('SELECT id FROM comments WHERE course_id = ? ORDER BY id LIMIT 500', p.id).map((r) => commentOut(r.id)) }; };
  routes['POST /courses/:id/comments'] = ({ user, p, body }) => {
    const c = courseFor(p.id, user);
    const text = str(body.text, 'Commentaire', { min: 1, max: 1000, multi: true });
    if (commentRate.blocked(user.id)) fail(429, 'Doucement ! Attends quelques secondes.');
    commentRate.hit(user.id);
    const f = mod.texte(user, text, false);
    const id = Number(db.run('INSERT INTO comments (course_id,user_id,text,created) VALUES (?,?,?,?)', c.id, user.id, f.t, now()).lastInsertRowid);
    if (f.alerte) mod.alerter(user, 'commentaire', id, f.t, f.alerte);
    const points = award(user.id, 'commentaire', String(id));
    if (c.user_id !== user.id) notify(c.user_id, 'commentaire', `${user.prenom} a commenté ton cours`, `« ${c.title} » : ${f.t}`, `/cours?id=${c.id}`);
    pushCourse(c, 'commentaire', { course_id: c.id });
    return { comment: commentOut(id), points };
  };
  routes['DELETE /comments/:id'] = ({ user, p }) => {
    const k = db.get('SELECT * FROM comments WHERE id = ?', p.id) || fail(404, 'Commentaire introuvable.');
    const c = db.get('SELECT * FROM courses WHERE id = ?', k.course_id);
    if (k.user_id !== user.id && c.user_id !== user.id && !mod.staff(user)) fail(403, 'Tu ne peux pas supprimer ce commentaire.');
    if (k.user_id !== user.id && c.user_id !== user.id) mod.noter(user, 'a supprimé', k.text, '', k.user_id);
    db.run('DELETE FROM comments WHERE id = ?', k.id);
    pushCourse(c, 'commentaire', { course_id: k.course_id });
    return {};
  };

  // ══ Classes ══
  routes['GET /classes'] = ({ user }) => ({ classes: db.all('SELECT c.* FROM classes c JOIN members m ON m.class_id = c.id WHERE m.user_id = ? ORDER BY m.joined DESC', user.id).map((c) => classOut(c, user)) });
  routes['POST /classes'] = ({ user, body }) => {
    const name = str(body.name, 'Nom de la classe', { min: 1, max: 50 });
    if (db.get('SELECT COUNT(*) n FROM classes WHERE creator_id = ?', user.id).n >= 20) fail(400, 'Tu as déjà créé 20 classes : supprime-en une d’abord.');
    const id = uid();
    const t = now();
    db.tx(() => {
      db.run('INSERT INTO classes VALUES (?,?,?,?,?)', id, name, newCode(), user.id, t);
      db.run('INSERT INTO members (class_id,user_id,joined) VALUES (?,?,?)', id, user.id, t);
    });
    return { class: classOut(classFor(id, user), user), points: award(user.id, 'classe-creee', id) };
  };
  routes['POST /classes/join'] = ({ user, body, ip }) => {
    const key = `j|${ip}|${user.id}`;
    if (loginFails.blocked(key)) fail(429, 'Trop de codes essayés. Réessaie dans quelques minutes.');
    const k = str(body.code, 'Code', { max: 20 }).toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (k.length !== 6) fail(400, 'Un code de classe fait 6 caractères.');
    const c = db.get('SELECT * FROM classes WHERE code = ?', k);
    if (!c) { loginFails.hit(key); fail(404, 'Aucune classe avec ce code. Vérifie-le avec la personne qui te l’a donné.'); }
    if (isMember(c.id, user.id)) fail(409, `Tu fais déjà partie de « ${c.name} ».`);
    const last = db.get('SELECT MAX(id) n FROM messages WHERE class_id = ?', c.id).n || 0;
    db.run('INSERT INTO members (class_id,user_id,joined,seen) VALUES (?,?,?,?)', c.id, user.id, now(), last);
    notify(c.creator_id, 'classe', `${user.prenom} a rejoint ta classe`, `${user.prenom} ${user.nom} fait maintenant partie de « ${c.name} ».`, `/classes?id=${c.id}`);
    pushClass(c.id, 'classes');
    return { class: classOut(c, user), points: award(user.id, 'classe-rejointe', c.id) };
  };
  routes['GET /classes/:id'] = ({ user, p }) => {
    const c = classFor(p.id, user);
    const membres = db.all('SELECT u.id, u.prenom, u.nom, u.couleur, m.joined FROM members m JOIN users u ON u.id = m.user_id WHERE m.class_id = ? ORDER BY u.id = ? DESC, u.prenom COLLATE NOCASE', c.id, c.creator_id);
    return { class: classOut(c, user), membres: membres.map((m) => ({ ...m, creator: m.id === c.creator_id })) };
  };
  routes['PATCH /classes/:id'] = ({ user, p, body }) => { const c = ownClass(p.id, user); db.run('UPDATE classes SET name = ? WHERE id = ?', str(body.name, 'Nom de la classe', { min: 1, max: 50 }), c.id); pushClass(c.id, 'classes'); return {}; };
  routes['POST /classes/:id/code'] = ({ user, p }) => { const c = ownClass(p.id, user); const k = newCode(); db.run('UPDATE classes SET code = ? WHERE id = ?', k, c.id); pushClass(c.id, 'classes'); return { code: k }; };
  routes['DELETE /classes/:id'] = ({ user, p }) => {
    const c = ownClass(p.id, user);
    const ids = db.all('SELECT user_id FROM members WHERE class_id = ?', c.id).map((m) => m.user_id);
    db.tx(() => {
      // Les cours de la classe ne doivent surtout pas devenir publics : ils redeviennent privés.
      db.run("UPDATE courses SET visibility = 'prive', class_id = NULL WHERE class_id = ?", c.id);
      db.run('DELETE FROM classes WHERE id = ?', c.id);
    });
    for (const id of ids) {
      if (id !== user.id) notify(id, 'classe', 'Classe supprimée', `« ${c.name} » a été supprimée par son créateur.`, '/classes');
      push(id, 'classes');
      push(id, 'cours');
    }
    return {};
  };
  routes['DELETE /classes/:id/members/:uid'] = ({ user, p }) => {
    const c = classFor(p.id, user);
    if (p.uid !== user.id && c.creator_id !== user.id) fail(403, 'Seul le créateur peut retirer un membre.');
    if (p.uid === c.creator_id) fail(400, 'Le créateur ne peut pas quitter sa classe, seulement la supprimer.');
    if (!isMember(c.id, p.uid)) fail(404, 'Cette personne n’est plus dans la classe.');
    db.run('DELETE FROM members WHERE class_id = ? AND user_id = ?', c.id, p.uid);
    if (p.uid !== user.id) notify(p.uid, 'classe', 'Tu as été retiré d’une classe', `Tu ne fais plus partie de « ${c.name} ».`, '/classes');
    push(p.uid, 'classes');
    push(p.uid, 'cours');
    pushClass(c.id, 'classes');
    return {};
  };
  createClassroom({ db, routes, fail, str, oneOf, isMember, classFor, notify, push, pushClass, now, award });
  routes['GET /classes/:id/messages'] = ({ user, p, url }) => {
    const c = classFor(p.id, user);
    const before = Number(url.searchParams.get('before')) || Number.MAX_SAFE_INTEGER;
    const rows = db.all('SELECT id FROM messages WHERE class_id = ? AND id < ? ORDER BY id DESC LIMIT 50', c.id, before).map((r) => msgOut(r.id)).reverse();
    return { messages: rows, more: rows.length === 50 };
  };
  routes['POST /classes/:id/seen'] = ({ user, p }) => {
    const c = classFor(p.id, user);
    db.run('UPDATE members SET seen = COALESCE((SELECT MAX(id) FROM messages WHERE class_id = ?1), 0) WHERE class_id = ?1 AND user_id = ?2', c.id, user.id);
    return {};
  };
  routes['POST /classes/:id/messages'] = ({ user, p, body }) => {
    const c = classFor(p.id, user);
    const text = str(body.text, 'Message', { min: 1, max: 1000, multi: true });
    if (chatRate.blocked(user.id)) fail(429, 'Doucement ! Attends quelques secondes.');
    const f = mod.texte(user, text, true);
    chatRate.hit(user.id);
    const id = Number(db.run('INSERT INTO messages (class_id,user_id,text,created) VALUES (?,?,?,?)', c.id, user.id, f.t, now()).lastInsertRowid);
    if (f.alerte) mod.alerter(user, 'message', id, f.t, f.alerte);
    db.run('UPDATE members SET seen = ? WHERE class_id = ? AND user_id = ?', id, c.id, user.id);
    const message = msgOut(id);
    pushClass(c.id, 'message', message);
    return { message };
  };
  function deleteMessage(m) {
    db.run('DELETE FROM messages WHERE id = ?', m.id);
    pushClass(m.class_id, 'message-supprime', { id: m.id, class_id: m.class_id });
  }
  routes['DELETE /messages/:id'] = ({ user, p }) => {
    const m = db.get('SELECT m.*, c.creator_id FROM messages m JOIN classes c ON c.id = m.class_id WHERE m.id = ?', p.id) || fail(404, 'Message introuvable.');
    if (m.user_id !== user.id && m.creator_id !== user.id && !mod.staff(user)) fail(403, 'Tu ne peux pas supprimer ce message.');
    if (m.user_id !== user.id && m.creator_id !== user.id) mod.noter(user, 'a supprimé', m.text, '', m.user_id);
    deleteMessage(m);
    return {};
  };

  // ══ Divers ══
  routes['GET /notifications'] = ({ user }) => ({ notifications: db.all('SELECT id, type, title, body, url, read, created FROM notifications WHERE user_id = ? ORDER BY id DESC LIMIT 60', user.id) });
  routes['POST /notifications/read'] = ({ user, body }) => {
    if (body.id) db.run('UPDATE notifications SET read = 1 WHERE user_id = ? AND id = ?', user.id, Number(body.id) || 0);
    else db.run('UPDATE notifications SET read = 1 WHERE user_id = ?', user.id);
    push(user.id, 'lu');
    return {};
  };
  routes['GET /quiz-results'] = ({ user }) => ({ results: db.all('SELECT title, score, total, created FROM quiz_results WHERE user_id = ? ORDER BY id DESC LIMIT 50', user.id) });
  routes['POST /quiz-results'] = ({ user, body }) => {
    const { score, total } = body;
    if (!Number.isInteger(score) || !Number.isInteger(total) || total < 1 || total > 500 || score < 0 || score > total) fail(400, 'Score invalide.');
    const id = db.run('INSERT INTO quiz_results (user_id,title,score,total,created) VALUES (?,?,?,?,?)', user.id, str(body.title, 'Titre', { min: 1, max: 100 }), score, total, now()).lastInsertRowid;
    return { points: award(user.id, 'qcm', String(id)) };
  };
  const KEYS = ['fiches', 'qcm', 'plans', 'moyenne', 'citations', 'pomodoro', 'tableau', 'prefs', 'agenda', 'sites', 'bac', 'labo', 'videos', 'coach'];
  routes['GET /store/:key'] = ({ user, p }) => {
    const r = db.get('SELECT json, updated FROM store WHERE user_id = ? AND key = ?', user.id, oneOf(p.key, KEYS, 'Clé'));
    return r ? { data: JSON.parse(r.json), updated: r.updated } : { data: null, updated: 0 };
  };
  routes['PUT /store/:key'] = ({ user, p, body }) => {
    oneOf(p.key, KEYS, 'Clé');
    const json = JSON.stringify(body.data ?? null);
    if (json.length > 2e6) fail(413, 'Trop de données pour cet outil.');
    db.run('INSERT INTO store VALUES (?,?,?,?) ON CONFLICT DO UPDATE SET json = excluded.json, updated = excluded.updated', user.id, p.key, json, now());
    return {};
  };
  routes['POST /reports'] = ({ user, body }) => {
    const kind = oneOf(body.kind, ['cours', 'commentaire', 'message', 'personne'], 'Type');
    const reason = str(body.reason, 'Raison', { min: 3, max: 300 });
    const target = str(String(body.target ?? ''), 'Cible', { min: 1, max: 40 });
    let excerpt;
    if (kind === 'personne') {
      const u = db.get('SELECT u.* FROM users u WHERE u.id = ?1 AND u.id <> ?2 AND EXISTS(SELECT 1 FROM members a JOIN members b ON a.class_id = b.class_id WHERE a.user_id = ?1 AND b.user_id = ?2)', target, user.id) || fail(404, 'Personne introuvable.');
      excerpt = mod.nom(u);
    } else if (kind === 'cours') excerpt = courseFor(target, user).title;
    else if (kind === 'commentaire') { const k = db.get('SELECT * FROM comments WHERE id = ?', target) || fail(404, 'Commentaire introuvable.'); courseFor(k.course_id, user); excerpt = k.text; }
    else { const m = db.get('SELECT * FROM messages WHERE id = ?', target) || fail(404, 'Message introuvable.'); classFor(m.class_id, user); excerpt = m.text; }
    if (db.get('SELECT 1 FROM reports WHERE user_id = ? AND kind = ? AND target = ?', user.id, kind, target)) fail(409, 'Tu as déjà signalé ce contenu. Un admin va le regarder.');
    db.run('INSERT INTO reports (user_id,kind,target,excerpt,reason,created) VALUES (?,?,?,?,?,?)', user.id, kind, target, excerpt.slice(0, 300), reason, now());
    mod.signale(kind, target);
    mod.prevenir('Nouveau signalement', reason);
    return {};
  };

  // ══ Administration ══
  admin['PATCH /admin/users/:id'] = ({ user, p, body }) => {
    if (p.id === user.id) fail(400, 'Tu ne peux pas retirer tes propres droits.');
    const u = db.get('SELECT * FROM users WHERE id = ?', p.id) || fail(404, 'Utilisateur introuvable.');
    const role = body.role ?? (body.admin ? 'admin' : 'eleve');
    oneOf(role, ['eleve', 'modo', 'admin'], 'Rôle');
    if (role !== 'eleve' && (mod.banni(u) || u.muet > now())) fail(400, 'Lève d’abord sa sanction.');
    db.run('UPDATE users SET admin = ?, modo = ? WHERE id = ?', role === 'admin' ? 1 : 0, role === 'modo' ? 1 : 0, u.id);
    mod.noter(user, 'a changé le rôle de', mod.nom(u), { eleve: 'élève', modo: 'modérateur', admin: 'admin' }[role], u.id);
    push(u.id, 'moderation');
    return {};
  };
  admin['POST /admin/users/:id/recovery'] = async ({ user, p }) => {
    const recovery = code(12);
    if (!db.run('UPDATE users SET recovery = ? WHERE id = ?', await hash(recovery), p.id).changes) fail(404, 'Utilisateur introuvable.');
    const u = db.get('SELECT * FROM users WHERE id = ?', p.id);
    mod.noter(user, 'a créé un code de secours pour', mod.nom(u), '', u.id);
    return { recovery };
  };
  admin['DELETE /admin/users/:id'] = ({ user, p }) => {
    if (p.id === user.id) fail(400, 'Supprime ton propre compte depuis ton profil.');
    const u = mod.cible(p.id, user);
    deleteUser(u.id);
    mod.noter(user, 'a supprimé le compte de', mod.nom(u));
    return {};
  };

  // ── routage ──
  const compile = (table, level) => Object.entries(table).map(([k, fn]) => {
    const [method, path] = k.split(' ');
    const names = [];
    const re = new RegExp(`^${path.replace(/:(\w+)/g, (_, n) => { names.push(n); return '([\\w-]{1,64})'; })}$`);
    return { method, re, names, fn, level };
  });
  const table = [...compile(open, 0), ...compile(routes, 1), ...compile(modo, 2), ...compile(admin, 3)];

  async function readJson(req) {
    let size = 0;
    const parts = [];
    for await (const c of req) { size += c.length; if (size > 3e6) fail(413, 'Requête trop volumineuse.'); parts.push(c); }
    if (!size) return {};
    let v;
    try { v = JSON.parse(Buffer.concat(parts).toString('utf8')); } catch { fail(400, 'Requête illisible.'); }
    return v && typeof v === 'object' && !Array.isArray(v) ? v : fail(400, 'Requête invalide.');
  }

  // En ligne, l'hébergeur ajoute l'adresse du visiteur à la fin de X-Forwarded-For (le début peut être inventé par le visiteur).
  const adresse = (req) => (enLigne ? String(req.headers['x-forwarded-for'] || '').split(',').map((x) => x.trim()).filter(Boolean).at(-1) || req.socket.remoteAddress : req.socket.remoteAddress);

  async function handle(req, res, url) {
    const path = url.pathname.slice(4);
    const cookies = [];
    const send = (status, data) => {
      if (res.headersSent) return;
      const h = { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'Cross-Origin-Resource-Policy': 'same-origin', 'X-Frame-Options': 'DENY' };
      if (cookies.length) h['Set-Cookie'] = cookies;
      if (!req.complete) h.Connection = 'close'; // corps non lu (envoi refusé) : on ferme proprement
      res.writeHead(status, h);
      res.end(JSON.stringify(data));
    };
    try {
      let known = false;
      for (const r of table) {
        const m = r.re.exec(path);
        if (!m) continue;
        known = true;
        if (r.method !== req.method) continue;
        if (req.method !== 'GET' && req.headers['x-internate'] !== '1') fail(403, 'Requête refusée.');
        let user = sessionUser(db, req);
        if (user && mod.banni(user)) { if (r.level) fail(403, mod.refus(user)); user = undefined; }
        if (user && now() - user.vu > 5 * 60e3) db.run('UPDATE users SET vu = ? WHERE id = ?', now(), user.id);
        if (r.level && !user) fail(401, 'Connecte-toi pour continuer.');
        if ((r.level === 2 && !mod.staff(user)) || (r.level === 3 && !user.admin)) fail(403, 'Réservé aux administrateurs.');
        const upload = req.method === 'POST' && path.endsWith('/files');
        const body = req.method === 'GET' || upload ? {} : await readJson(req);
        mod.controler(user, req.method, path, body);
        const p = Object.fromEntries(r.names.map((n, i) => [n, m[i + 1]]));
        const out = await r.fn({ req, res, url, user, body, ip: adresse(req), p, setCookie: (c) => cookies.push(enLigne ? `${c}; Secure` : c) });
        if (out !== null) send(200, out);
        return;
      }
      fail(known ? 405 : 404, 'Adresse inconnue.');
    } catch (e) {
      if (!(e instanceof ApiError) && e.code !== 'ECONNRESET') console.error(`[${req.method} ${url.pathname}]`, e);
      send(e.status || 500, { error: e instanceof ApiError ? e.message : 'Erreur du serveur. Réessaie.' });
    }
  }
  return { handle, close() { clearInterval(ping); for (const s of streams.values()) for (const r of s) r.end(); } };
}
