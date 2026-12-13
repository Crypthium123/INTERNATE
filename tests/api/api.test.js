import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { openDb, backup } from '../../server/db.js';
import { createApp } from '../../server/app.js';

let dir, db, server, base;
before(async () => {
  dir = mkdtempSync(join(tmpdir(), 'internate-test-'));
  db = openDb(dir);
  server = createApp(db).server;
  await new Promise((r) => { server.listen(0, '127.0.0.1', r); });
  base = `http://127.0.0.1:${server.address().port}`;
});
after(() => { server.close(); server.closeAllConnections(); db.close(); rmSync(dir, { recursive: true, force: true }); });

class Client {
  async call(method, path, body) {
    const raw = body instanceof Uint8Array;
    const r = await fetch(`${base}/api${path}`, { method, headers: { 'X-Internate': '1', ...(this.cookie ? { Cookie: this.cookie } : {}) }, body: body === undefined ? undefined : raw ? body : JSON.stringify(body) });
    const c = r.headers.get('set-cookie');
    if (c) [this.cookie] = c.split(';');
    const text = await r.text();
    let data;
    try { data = JSON.parse(text); } catch { data = { text }; }
    return { ...data, status: r.status, headers: r.headers };
  }
  get(p) { return this.call('GET', p); }
  post(p, b = {}) { return this.call('POST', p, b); }
  put(p, b) { return this.call('PUT', p, b); }
  patch(p, b) { return this.call('PATCH', p, b); }
  del(p) { return this.call('DELETE', p); }
}
let n = 0;
async function user(prenom) {
  const c = new Client();
  c.email = `eleve${++n}@test.fr`;
  const r = await c.post('/auth/register', { prenom, nom: 'Test', email: c.email, password: 'motdepasse1' });
  assert.equal(r.status, 200, r.error);
  Object.assign(c, { id: r.user.id, recovery: r.recovery, first: r.user });
  return c;
}
const cours = (x = {}) => ({ title: 'Les suites', filiere: 'generale', annee: '1ere', matiere: 'mathematiques', visibility: 'public', content: '# Suites', ...x });
async function klass(owner, ...joiners) {
  const { class: k } = await owner.post('/classes', { name: '1G10' });
  for (const j of joiners) assert.equal((await j.post('/classes/join', { code: k.code.toLowerCase() })).status, 200);
  return k;
}
let boss;

test('compte : inscription, connexion, déconnexion, doublons', async () => {
  boss = await user('Ada');
  assert.equal(boss.first.admin, true, 'le premier compte administre');
  assert.equal(boss.first.stats.xp, 50);
  assert.ok(!('pass' in boss.first) && !('recovery' in boss.first));
  const b = await user('Bob');
  assert.equal(b.first.admin, false);
  assert.equal((await new Client().post('/auth/register', { prenom: 'X', nom: 'Y', email: boss.email.toUpperCase(), password: 'motdepasse1' })).status, 409);
  assert.equal((await new Client().post('/auth/register', { prenom: 'X', nom: 'Y', email: 'x@y.fr', password: 'court' })).status, 400);
  const c = new Client();
  assert.equal((await c.post('/auth/login', { email: b.email, password: 'faux' })).status, 401);
  assert.equal((await c.post('/auth/login', { email: b.email, password: 'motdepasse1' })).status, 200);
  assert.equal((await c.get('/me')).user.prenom, 'Bob');
  await c.post('/auth/logout');
  assert.equal((await c.get('/me')).user, null);
  assert.equal((await c.get('/courses')).status, 401);
});

test('compte : blocage après trop d’essais, code de secours', async () => {
  const u = await user('Zoe');
  const c = new Client();
  for (let i = 0; i < 8; i++) await c.post('/auth/login', { email: u.email, password: 'non' });
  assert.equal((await c.post('/auth/login', { email: u.email, password: 'motdepasse1' })).status, 429);
  const d = new Client();
  assert.equal((await d.post('/auth/reset', { email: u.email, recovery: 'AAAAAAAAAAAA', password: 'nouveau123' })).status, 401);
  const r = await d.post('/auth/reset', { email: u.email, recovery: u.recovery.match(/.{4}/g).join('-').toLowerCase(), password: 'nouveau123' });
  assert.equal(r.status, 200);
  assert.notEqual(r.recovery, u.recovery);
  assert.equal((await u.get('/courses')).status, 401, 'les anciennes sessions sont fermées');
  assert.equal((await d.get('/courses')).status, 200);
});

test('sécurité : en-tête requis, origine vérifiée, pas de sortie du dossier', async () => {
  const call = (path, opt) => fetch(base + path, opt).then((r) => r.status);
  assert.equal(await call('/api/auth/login', { method: 'POST', body: '{}' }), 403);
  assert.equal(await call('/api/auth/login', { method: 'POST', headers: { Origin: 'http://mechant.fr', 'X-Internate': '1' }, body: '{}' }), 403);
  assert.equal(await call('/api/auth/login', { method: 'POST', headers: { 'X-Internate': '1' }, body: '{oups' }), 400);
  assert.equal(await call('/api/inconnu'), 404);
  assert.notEqual(await call('/..%2f..%2fpackage.json'), 200);
  assert.notEqual(await call('/..%5c..%5cpackage.json'), 200);
  assert.equal(await call('/%E0%A4%A'), 400);
});

test('cours : créer, lire, modifier, supprimer — et seulement les siens', async () => {
  const a = await user('Ana');
  const b = await user('Ben');
  const r = await a.post('/courses', cours());
  assert.equal(r.points, 20);
  assert.equal((await b.get('/courses')).courses.find((c) => c.id === r.id).author.prenom, 'Ana');
  assert.equal((await b.get(`/courses/${r.id}`)).course.content, '# Suites');
  assert.equal((await b.patch(`/courses/${r.id}`, cours({ title: 'Piraté' }))).status, 403);
  assert.equal((await b.del(`/courses/${r.id}`)).status, 403);
  assert.equal((await a.patch(`/courses/${r.id}`, cours({ title: 'Suites 2' }))).status, 200);
  assert.equal((await a.get(`/courses/${r.id}`)).course.title, 'Suites 2');
  assert.equal((await a.del(`/courses/${r.id}`)).status, 200);
  assert.equal((await a.get(`/courses/${r.id}`)).status, 404);
});

test('cours : validations', async () => {
  const a = await user('Val');
  for (const x of [{ title: '  ' }, { title: 'x'.repeat(101) }, { matiere: 'magie' }, { filiere: '' }, { link: 'javascript:alert(1)' }, { link: 'pas un lien' }, { visibility: 'classe', class_id: 'inconnue' }, { specialite: 'Inventée' }, { title: 5 }]) {
    const r = await a.post('/courses', cours(x));
    assert.ok([400, 403].includes(r.status), `${JSON.stringify(x)} → ${r.status}`);
    assert.ok(r.error);
  }
  assert.equal((await a.post('/courses', cours({ link: 'https://fr.wikipedia.org/wiki/Suite' }))).status, 200);
});

test('confidentialité : privé, classe, et suppression de la classe', async () => {
  const a = await user('Cam');
  const b = await user('Dan');
  const x = await user('Eve');
  const k = await klass(a, b);
  const prive = (await a.post('/courses', cours({ visibility: 'prive' }))).id;
  const classe = (await a.post('/courses', cours({ visibility: 'classe', class_id: k.id }))).id;
  const ids = async (c) => (await c.get('/courses')).courses.map((y) => y.id);
  assert.ok(!(await ids(b)).includes(prive));
  assert.ok((await ids(b)).includes(classe));
  assert.ok(!(await ids(x)).includes(classe));
  for (const p of ['', '/comments']) assert.equal((await x.get(`/courses/${classe}${p}`)).status, 404);
  assert.equal((await x.post(`/courses/${classe}/comments`, { text: 'coucou' })).status, 404);
  assert.equal((await x.get(`/classes/${k.id}`)).status, 404);
  assert.equal((await x.get(`/classes/${k.id}/messages`)).status, 404);
  assert.equal((await x.post(`/classes/${k.id}/messages`, { text: 'hé' })).status, 404);
  await a.del(`/classes/${k.id}`);
  assert.ok(!(await ids(x)).includes(classe), 'un cours de classe ne devient jamais public');
  assert.ok(!(await ids(b)).includes(classe));
  assert.ok((await ids(a)).includes(classe));
});

test('fichiers : envoi, lecture, droits, formats refusés, nettoyage disque', async () => {
  const a = await user('Fil');
  const b = await user('Gil');
  const { id } = await a.post('/courses', cours({ visibility: 'prive' }));
  const bytes = new TextEncoder().encode('%PDF-1.4 bonjour');
  const send = (who, name, data = bytes) => who.call('POST', `/courses/${id}/files?name=${encodeURIComponent(name)}`, data);
  const up = await send(a, 'Chapitre été (1).pdf');
  assert.equal(up.status, 200, up.error);
  const got = await a.get(`/files/${up.file.id}`);
  assert.equal(got.text, '%PDF-1.4 bonjour');
  assert.equal(got.headers.get('content-type'), 'application/pdf');
  assert.match(got.headers.get('content-disposition'), /^inline/);
  assert.equal((await b.get(`/files/${up.file.id}`)).status, 404);
  for (const name of ['x.html', 'x.svg', 'constructor', 'x.constructor']) assert.equal((await send(a, name)).status, 415, name);
  assert.equal((await send(a, 'vide.pdf', new Uint8Array(0))).status, 400);
  assert.equal((await send(b, 'x.pdf')).status, 404);
  await a.del(`/courses/${id}`);
  await new Promise((r) => { setTimeout(r, 150); });
  assert.equal(readdirSync(join(dir, 'fichiers')).length, 0);
});

test('classes : rejoindre, retirer, nouveau code, quitter', async () => {
  const a = await user('Hal');
  const b = await user('Ivy');
  const k = await klass(a, b);
  assert.equal((await b.post('/classes/join', { code: k.code })).status, 409);
  assert.equal((await b.post('/classes/join', { code: 'ZZZZZZ' })).status, 404);
  assert.equal((await b.post('/classes/join', { code: 'abc' })).status, 400);
  assert.equal((await b.del(`/classes/${k.id}`)).status, 403);
  assert.equal((await b.post(`/classes/${k.id}/code`)).status, 403);
  assert.equal((await b.del(`/classes/${k.id}/members/${a.id}`)).status, 403);
  assert.equal((await a.del(`/classes/${k.id}/members/${a.id}`)).status, 400);
  const d = await a.get(`/classes/${k.id}`);
  assert.equal(d.membres.length, 2);
  assert.equal(d.membres[0].creator, true);
  assert.ok(!('email' in d.membres[1]), 'les emails des élèves ne sont pas exposés');
  assert.equal((await a.del(`/classes/${k.id}/members/${b.id}`)).status, 200);
  const neuf = await a.post(`/classes/${k.id}/code`);
  assert.equal((await b.post('/classes/join', { code: k.code })).status, 404, 'l’ancien code ne marche plus');
  assert.equal((await b.post('/classes/join', { code: neuf.code })).status, 200);
  assert.equal((await b.del(`/classes/${k.id}/members/${b.id}`)).status, 200);
  assert.equal((await b.get('/classes')).classes.length, 0);
});

test('chat : envoi, temps réel, non-lus, suppression, limite', async () => {
  const a = await user('Jan');
  const b = await user('Kim');
  const k = await klass(a, b);
  const ac = new AbortController();
  const es = await fetch(`${base}/api/events`, { headers: { Cookie: b.cookie }, signal: ac.signal });
  const reader = es.body.getReader();
  const m = (await a.post(`/classes/${k.id}/messages`, { text: '  Salut <b>toi</b>  ' })).message;
  assert.equal(m.text, 'Salut <b>toi</b>');
  let buf = '';
  while (!buf.includes('event: message')) buf += new TextDecoder().decode((await reader.read()).value);
  ac.abort();
  assert.match(buf, /Salut/);
  assert.equal((await b.get('/classes')).classes[0].unread, 1);
  assert.equal((await a.get('/classes')).classes[0].unread, 0);
  await b.post(`/classes/${k.id}/seen`);
  assert.equal((await b.get('/classes')).classes[0].unread, 0);
  assert.equal((await b.del(`/messages/${m.id}`)).status, 403);
  assert.equal((await a.del(`/messages/${m.id}`)).status, 200);
  assert.equal((await a.post(`/classes/${k.id}/messages`, { text: '   ' })).status, 400);
  let last;
  for (let i = 0; i < 8; i++) last = await b.post(`/classes/${k.id}/messages`, { text: `spam ${i}` });
  assert.equal(last.status, 429);
});

test('commentaires et notifications', async () => {
  const a = await user('Lou');
  const b = await user('Mia');
  const x = await user('Noé');
  const { id } = await a.post('/courses', cours());
  const r = await b.post(`/courses/${id}/comments`, { text: 'Merci !' });
  assert.equal(r.comment.author.prenom, 'Mia');
  assert.equal((await a.get('/me')).user.unread, 1);
  const notif = (await a.get('/notifications')).notifications[0];
  assert.equal(notif.url, `/cours?id=${id}`);
  await a.post('/notifications/read', { id: notif.id });
  assert.equal((await a.get('/me')).user.unread, 0);
  assert.equal((await x.del(`/comments/${r.comment.id}`)).status, 403);
  assert.equal((await a.del(`/comments/${r.comment.id}`)).status, 200, 'l’auteur du cours modère');
});

test('XP : une seule fois par cours, plafonds, pas de triche', async () => {
  const a = await user('Oli');
  const b = await user('Pia');
  const { id } = await b.post('/courses', cours());
  assert.equal((await a.put(`/courses/${id}/progress`, { done: true })).points, 10);
  await a.put(`/courses/${id}/progress`, { done: false });
  assert.equal((await a.put(`/courses/${id}/progress`, { done: true })).points, 0);
  assert.equal((await a.post('/xp', { action: 'cours' })).status, 400);
  assert.equal((await a.post('/xp', { action: 'outil', ref: 'qcm' })).points, 2);
  assert.equal((await a.post('/xp', { action: 'outil', ref: 'qcm' })).points, 0);
  const { stats } = (await a.get('/me')).user;
  assert.equal(stats.xp, 62);
  assert.equal(stats.streak, 1);
  assert.equal(stats.week.at(-1).xp, 62);
  assert.equal((await a.post('/quiz-results', { title: 'x', score: 5, total: 3 })).status, 400);
  assert.equal((await a.post('/quiz-results', { title: 'x', score: 3, total: 3 })).points, 10);
});

test('niveau supérieur : notification à 500 XP', async () => {
  const a = await user('Qin');
  db.run('INSERT INTO xp_log VALUES (?,?,?,?,?)', a.id, 'outil', 'test', '2020-01-01', 445);
  await a.post('/xp', { action: 'pomodoro' });
  assert.equal((await a.get('/me')).user.stats.niveau, 2);
  assert.match((await a.get('/notifications')).notifications[0].title, /Niveau 2/);
});

test('données d’outils : séparées par utilisateur', async () => {
  const a = await user('Rex');
  const b = await user('Sam');
  await a.put('/store/fiches', { data: [{ q: 'été', r: 'soleil' }] });
  assert.deepEqual((await a.get('/store/fiches')).data, [{ q: 'été', r: 'soleil' }]);
  assert.equal((await b.get('/store/fiches')).data, null);
  assert.equal((await a.put('/store/pirate', { data: 1 })).status, 400);
});

test('signalements et administration', async () => {
  const a = await user('Tim');
  const b = await user('Uma');
  const { id } = await a.post('/courses', cours({ title: 'Douteux' }));
  assert.equal((await b.post('/reports', { kind: 'cours', target: id, reason: 'Contenu inapproprié' })).status, 200);
  assert.equal((await b.post('/reports', { kind: 'cours', target: id, reason: 'Contenu inapproprié' })).status, 409);
  assert.equal((await b.get('/admin')).status, 403);
  const adm = await boss.get('/admin');
  const rep = adm.reports.find((r) => r.target === id);
  assert.equal(rep.excerpt, 'Douteux');
  assert.ok(!JSON.stringify(adm).includes('"pass"'));
  await boss.del(`/admin/reports/${rep.id}?contenu`);
  assert.equal((await a.get(`/courses/${id}`)).status, 404);
  const { recovery } = await boss.post(`/admin/users/${b.id}/recovery`);
  assert.equal((await new Client().post('/auth/reset', { email: b.email, recovery, password: 'encoreun1' })).status, 200);
});

test('suppression de compte : tout part, la classe est transmise', async () => {
  const a = await user('Vic');
  const b = await user('Wil');
  const k = await klass(a, b);
  await a.post('/courses', cours({ title: 'À effacer' }));
  await a.post(`/classes/${k.id}/messages`, { text: 'bye' });
  assert.equal((await a.get('/me/export')).cours.length, 1);
  assert.equal((await a.post('/me/delete', { current: 'faux' })).status, 403);
  assert.equal((await a.post('/me/delete', { current: 'motdepasse1' })).status, 200);
  assert.equal((await a.get('/me')).user, null);
  assert.equal((await b.get(`/classes/${k.id}`)).class.creator, true);
  assert.equal((await b.get(`/classes/${k.id}/messages`)).messages.length, 0);
  assert.ok(!(await b.get('/courses')).courses.some((c) => c.title === 'À effacer'));
});

test('sauvegarde quotidienne', () => { backup(db); backup(db); assert.equal(readdirSync(join(dir, 'sauvegardes')).length, 1); });
test('suppression d’un compte connecté en direct : le serveur reste debout, le flux se ferme', async () => {
  const c = await user('Direct');
  const r = await fetch(`${base}/api/events`, { headers: { Cookie: c.cookie } });
  const fin = (async () => { for await (const _ of r.body); })().catch(() => {});
  assert.equal((await c.post('/me/delete', { current: 'motdepasse1' })).status, 200);
  await fin;
  assert.equal((await fetch(`${base}/api/stats`)).status, 200);
});
test('changer son mot de passe ferme les flux des autres appareils', async () => {
  const c = await user('Flux');
  const r = await fetch(`${base}/api/events`, { headers: { Cookie: c.cookie } });
  const fin = (async () => { for await (const _ of r.body); })().catch(() => {});
  assert.equal((await c.post('/me/password', { current: 'motdepasse1', next: 'motdepasse2' })).status, 200);
  await fin;
});

test('paramètres : notifications coupées, autres appareils déconnectés', async () => {
  const a = await user('Lina');
  const b = await user('Tom');
  const { course } = await a.post('/courses', cours());
  const nb = async () => (await a.get('/notifications')).notifications.length;
  const id = course?.id ?? (await a.get('/courses')).courses.find((c) => c.author.id === a.id).id;
  await b.post(`/courses/${id}/comments`, { text: 'Un' });
  const avant = await nb();
  assert.ok(avant >= 1);
  assert.equal((await a.put('/store/prefs', { data: { notifs: { commentaire: false } } })).status, 200);
  await b.post(`/courses/${id}/comments`, { text: 'Deux' });
  assert.equal(await nb(), avant);
  await a.put('/store/prefs', { data: 'abîmé' });
  await b.post(`/courses/${id}/comments`, { text: 'Trois' });
  assert.equal(await nb(), avant + 1);
  const a2 = new Client();
  await a2.post('/auth/login', { email: a.email, password: 'motdepasse1' });
  assert.ok((await a2.get('/me')).user);
  await a.post('/me/logout-others');
  assert.equal((await a2.get('/me')).user, null);
  assert.ok((await a.get('/me')).user);
});

test('classe : devoirs et fiches partagés, réservés aux membres', async () => {
  const a = await user('Ana');
  const b = await user('Bob');
  const x = await user('Xav');
  const { class: k } = await a.post('/classes', { name: 'P1' });
  await b.post('/classes/join', { code: k.code });
  const dev = { kind: 'devoir', titre: 'Ex 12', matiere: 'svt', date: '2026-12-18', type: 'controle', note: '' };
  const { partage } = await a.post(`/classes/${k.id}/partages`, dev);
  assert.equal((await b.get('/partages?kind=devoir')).partages[0].titre, 'Ex 12');
  assert.equal((await b.get('/partages')).partages[0].type, 'controle');
  assert.equal((await x.get('/partages')).partages.length, 0);
  assert.equal((await x.get(`/partages?classe=${k.id}`)).status, 404);
  assert.equal((await x.post(`/classes/${k.id}/partages`, dev)).status, 404);
  assert.equal((await x.del(`/partages/${partage.id}`)).status, 404);
  assert.equal((await b.del(`/partages/${partage.id}`)).status, 403);
  for (const faux of [{ date: '2026-99-01' }, { date: 12 }, { matiere: 'x' }, { type: 'x' }, { kind: 'x' }, { kind: 'fiches', cartes: [] }, { kind: 'fiches', cartes: [null] }, { kind: 'qcm', questions: [{ t: 'q', reps: [{ t: 'a', ok: false }, { t: 'b', ok: false }] }] }]) assert.equal((await a.post(`/classes/${k.id}/partages`, { ...dev, ...faux })).status, 400, JSON.stringify(faux));
  assert.equal((await a.post(`/classes/${k.id}/partages`, { kind: 'fiches', titre: 'F', matiere: 'svt', cartes: [{ q: 'a', r: 'b' }] })).status, 200);
  assert.equal((await a.del(`/partages/${partage.id}`)).status, 200);
  assert.equal((await b.get('/partages')).partages.length, 1);
});
test('quiz en direct : une partie complète', async () => {
  const a = await user('Ana');
  const b = await user('Bob');
  const c = await user('Cid');
  const x = await user('Xav');
  const { class: k } = await a.post('/classes', { name: 'Q' });
  await b.post('/classes/join', { code: k.code });
  await c.post('/classes/join', { code: k.code });
  const q = (t) => ({ t, exp: 'car', reps: [{ t: 'non', ok: false }, { t: 'oui', ok: true }] });
  const { quiz } = await a.post(`/classes/${k.id}/quiz`, { titre: 'Test', duree: 20, questions: [q('1'), q('2')] });
  const u = `/quiz/${quiz.id}`;
  assert.equal((await b.post(`/classes/${k.id}/quiz`, { titre: 'Bis', duree: 20, questions: [q('1')] })).status, 409);
  assert.equal((await x.get(u)).status, 404);
  assert.equal((await a.post(`${u}/suite`)).status, 400, 'personne dans la salle');
  await b.post(`${u}/rejoindre`);
  await c.post(`${u}/rejoindre`);
  assert.equal((await b.post(`${u}/suite`)).status, 403);
  await a.post(`${u}/suite`);
  let v = (await b.get(u)).quiz;
  assert.equal(v.etat, 'question');
  assert.equal(v.question.justes, null, 'la bonne réponse n’est jamais envoyée avant la fin');
  assert.equal(JSON.stringify(v).includes('"car"'), false);
  assert.equal((await a.post(`${u}/reponse`, { n: 0, choix: 1 })).status, 403);
  assert.equal((await b.post(`${u}/reponse`, { n: 0, choix: 9 })).status, 400);
  await b.post(`${u}/reponse`, { n: 0, choix: 1 });
  assert.equal((await b.post(`${u}/reponse`, { n: 0, choix: 0 })).status, 409);
  v = (await c.post(`${u}/reponse`, { n: 0, choix: 0 })).quiz;
  assert.equal(v.etat, 'reponse', 'tout le monde a répondu');
  assert.deepEqual([v.juste, v.gain], [false, 0]);
  assert.deepEqual(v.question.votes, [1, 1]);
  v = (await b.get(u)).quiz;
  assert.ok(v.gain > 900);
  await a.post(`${u}/suite`);
  await a.post(`${u}/suite`);
  v = (await a.post(`${u}/suite`)).quiz;
  assert.equal(v.etat, 'fin');
  assert.equal(v.joueurs[0].prenom, 'Bob');
  assert.equal((await b.del(u)).status, 403);
  assert.equal((await a.del(u)).status, 200);
  assert.equal((await b.get(u)).status, 404);
});

test('modération : avertir, couper la parole, suspendre, lever', async () => {
  const adm = new Client();
  assert.equal((await adm.post('/auth/login', { email: 'eleve1@test.fr', password: 'motdepasse1' })).status, 200);
  const u = await user('Puni');
  const k = (await u.post('/classes', { name: 'Essai' })).class.id;
  assert.equal((await u.post(`/admin/users/${u.id}/sanction`, { type: 'avertir', raison: 'non' })).status, 403);
  await adm.post(`/admin/users/${u.id}/sanction`, { type: 'avertir', raison: 'Doucement' });
  assert.equal((await u.get('/me')).user.avertissements[0].raison, 'Doucement');
  await u.post('/me/avertissements');
  assert.equal((await u.get('/me')).user.avertissements.length, 0);
  assert.equal((await adm.post(`/admin/users/${u.id}/sanction`, { type: 'muet', heures: 1, raison: 'Insultes' })).status, 200);
  assert.equal((await u.post(`/classes/${k}/messages`, { text: 'coucou' })).status, 403);
  assert.equal((await u.post('/courses', cours())).status, 403);
  await adm.post(`/admin/users/${u.id}/sanction`, { type: 'lever' });
  assert.equal((await u.post(`/classes/${k}/messages`, { text: 'coucou' })).status, 200);
  await adm.post(`/admin/users/${u.id}/sanction`, { type: 'bannir', heures: 0, raison: 'Harcèlement' });
  assert.equal((await u.get('/courses')).status, 401);
  const non = await u.post('/auth/login', { email: u.email, password: 'motdepasse1' });
  assert.equal(non.status, 403); assert.match(non.error, /définitivement.*Harcèlement/);
  await adm.post(`/admin/users/${u.id}/sanction`, { type: 'lever' });
  assert.equal((await u.post('/auth/login', { email: u.email, password: 'motdepasse1' })).status, 200);
  const moi = (await adm.get('/me')).user.id;
  assert.equal((await adm.post(`/admin/users/${moi}/sanction`, { type: 'avertir', raison: 'test' })).status, 400);
  assert.ok((await adm.get('/admin/journal')).journal.length >= 5);
});
test('modération : rôle modérateur et ses limites', async () => {
  const adm = new Client(); await adm.post('/auth/login', { email: 'eleve1@test.fr', password: 'motdepasse1' });
  const m = await user('Modo'); const u = await user('Autre'); const boss = (await adm.get('/me')).user.id;
  assert.equal((await adm.patch(`/admin/users/${m.id}`, { role: 'modo' })).status, 200);
  const vue = await m.get('/admin');
  assert.equal(vue.status, 200); assert.ok(vue.users.every((x) => x.email === ''), 'un modérateur ne voit pas les emails');
  assert.equal((await m.post(`/admin/users/${u.id}/sanction`, { type: 'bannir', heures: 1, raison: 'essai' })).status, 403);
  assert.equal((await m.post(`/admin/users/${u.id}/sanction`, { type: 'muet', heures: 0, raison: 'essai' })).status, 403);
  assert.equal((await m.post(`/admin/users/${boss}/sanction`, { type: 'avertir', raison: 'essai' })).status, 403);
  for (const x of [await m.patch('/admin/reglages', { lecture: true }), await m.patch(`/admin/users/${u.id}`, { role: 'admin' }), await m.del(`/admin/users/${u.id}`), await m.post(`/admin/users/${u.id}/recovery`)]) assert.equal(x.status, 403);
  const prive = (await u.post('/courses', cours({ visibility: 'prive', title: 'Mon secret' }))).id;
  assert.equal((await m.get(`/courses/${prive}`)).status, 404);
  assert.equal((await adm.get(`/courses/${prive}`)).status, 404, 'un cours privé reste privé');
  assert.ok(!(await m.get('/admin/contenus?type=cours&q=secret')).contenus.length);
});
test('modération : filtre, masquage, lecture seule, inscriptions', async () => {
  const adm = new Client(); await adm.post('/auth/login', { email: 'eleve1@test.fr', password: 'motdepasse1' });
  const [a, b, c] = [await user('A'), await user('B'), await user('C')];
  const k = (await a.post('/classes', { name: 'Filtre' })).class;
  for (const x of [b, c]) await x.post('/classes/join', { code: k.code });
  assert.equal((await a.post(`/classes/${k.id}/messages`, { text: 'espèce de Connârd va' })).message.text, 'espèce de ••••••• va');
  assert.equal((await a.post('/courses', cours({ title: 'connard' }))).status, 400);
  await adm.patch('/admin/reglages', { filtre: 'bloquer' });
  assert.equal((await a.post(`/classes/${k.id}/messages`, { text: 'connard' })).status, 400);
  await adm.patch('/admin/reglages', { filtre: 'masquer', seuil: 2 });
  const id = (await a.post('/courses', cours({ title: 'Faux cours' }))).id;
  await b.post('/reports', { kind: 'cours', target: id, reason: 'Contenu faux' });
  assert.equal((await b.get(`/courses/${id}`)).status, 200);
  await c.post('/reports', { kind: 'cours', target: id, reason: 'Contenu faux' });
  assert.equal((await b.get(`/courses/${id}`)).status, 404, 'caché après deux signalements');
  assert.ok(!(await b.get('/courses')).courses.some((x) => x.id === id));
  const r = (await adm.get('/admin')).reports.find((x) => x.target === id);
  await adm.del(`/admin/reports/${r.id}`);
  assert.equal((await b.get(`/courses/${id}`)).status, 200, 'remis quand on ignore');
  const m = (await a.post(`/classes/${k.id}/messages`, { text: 'bonjour' })).message;
  await adm.post(`/admin/contenus/message/${m.id}/masquer`);
  const vu = (await b.get(`/classes/${k.id}/messages`)).messages.find((x) => x.id === m.id);
  assert.equal(vu.masque, true); assert.ok(!vu.text.includes('bonjour'));
  assert.equal((await b.post('/reports', { kind: 'personne', target: a.id, reason: 'Harcèlement' })).status, 200);
  await adm.patch('/admin/reglages', { lecture: true, inscriptions: false });
  assert.equal((await b.post(`/classes/${k.id}/messages`, { text: 'ok' })).status, 403);
  assert.equal((await b.post(`/classes/${k.id}/seen`)).status, 200);
  assert.equal((await new Client().post('/auth/register', { prenom: 'Z', nom: 'Z', email: 'z@z.fr', password: 'motdepasse1' })).status, 403);
  await adm.patch('/admin/reglages', { lecture: false, inscriptions: true, seuil: 3, annonce: { texte: 'Bonjour', ton: 'info' } });
  assert.equal((await b.get('/me')).user.annonce.texte, 'Bonjour');
  await adm.patch('/admin/reglages', { annonce: null });
  await adm.post(`/admin/users/${a.id}/vider`);
  assert.equal((await b.get(`/classes/${k.id}/messages`)).messages.filter((x) => x.author.id === a.id).length, 0);
});

test('sécurité : mots de passe trop faciles refusés, en-têtes de protection, mémoire du Coach', async () => {
  for (const pw of ['12345678', 'azertyuiop', 'aaaaaaaaaa', 'Motdepasse']) {
    const r = await new Client().post('/auth/register', { prenom: 'Faible', nom: 'Test', email: `faible${pw.length}${pw[0]}@test.fr`, password: pw });
    assert.equal(r.status, 400, pw);
    assert.match(r.error, /trop facile/);
  }
  const page = await fetch(`${base}/`);
  for (const h of ['x-frame-options', 'cross-origin-opener-policy', 'permissions-policy', 'x-content-type-options', 'referrer-policy']) assert.ok(page.headers.get(h), h);
  const a = await new Client().get('/stats');
  assert.equal(a.headers.get('x-frame-options'), 'DENY');
  const u = await user('Coach');
  assert.equal((await u.put('/store/coach', { data: { outils: { derivees: { S: 2, n: 1, bons: 1, dernier: 1 } } } })).status, 200);
  assert.equal((await u.get('/store/coach')).data.outils.derivees.S, 2);
  assert.equal((await u.get('/store/inconnu')).status, 400);
});
