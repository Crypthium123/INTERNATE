// La classe ensemble : devoirs communs, fiches et QCM partagés, quiz en direct.
import { uid, limiter } from './auth.js';
import { MATIERES } from '../src/data/referentiel.js';

const KINDS = ['devoir', 'fiches', 'qcm'];
const TYPES = ['devoir', 'controle', 'oral', 'autre'];
const DATE = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
const QUIZ_VIE = 2 * 3600e3;

export function createClassroom({ db, routes, fail, str, oneOf, isMember, classFor, notify, push, pushClass, now }) {
  const rythme = limiter(20, 10 * 60e3);
  const liste = (v, max, label) => (Array.isArray(v) && v.length >= 1 && v.length <= max ? v : fail(400, `${label} : liste invalide.`));
  const objet = (v) => (v && typeof v === 'object' ? v : {});
  const questions = (v) => liste(v, 60, 'Questions').map((q) => {
    const reps = liste(objet(q).reps, 6, 'Réponses').map((r) => ({ t: str(objet(r).t, 'Réponse', { min: 1, max: 200 }), ok: objet(r).ok === true }));
    if (reps.length < 2 || !reps.some((r) => r.ok)) fail(400, 'Chaque question a besoin de deux réponses, dont une juste.');
    return { t: str(q.t, 'Question', { min: 1, max: 400 }), exp: str(q.exp, 'Explication', { max: 400 }), reps };
  });

  // ── devoirs, fiches et QCM de la classe ──
  const sortie = (x) => {
    const a = db.get('SELECT id, prenom, nom, couleur FROM users WHERE id = ?', x.user_id);
    return { id: x.id, class_id: x.class_id, classe: x.classe, kind: x.kind, titre: x.titre, matiere: x.matiere, date: x.date, created: x.created, author: a, ...JSON.parse(x.json) };
  };
  routes['GET /partages'] = ({ user, url }) => {
    const kind = url.searchParams.get('kind');
    const classe = url.searchParams.get('classe');
    if (classe) classFor(classe, user);
    const l = db.all('SELECT p.*, c.name classe FROM partages p JOIN classes c ON c.id = p.class_id JOIN members m ON m.class_id = p.class_id AND m.user_id = ? WHERE (? IS NULL OR p.class_id = ?) AND (? IS NULL OR p.kind = ?) ORDER BY p.created DESC LIMIT 300', user.id, classe, classe, kind, kind);
    return { partages: l.map(sortie) };
  };
  routes['POST /classes/:id/partages'] = ({ user, p, body }) => {
    const c = classFor(p.id, user);
    const kind = oneOf(body.kind, KINDS, 'Type');
    const titre = str(body.titre, 'Titre', { min: 1, max: 120 });
    const matiere = oneOf(body.matiere, MATIERES.map((m) => m.id), 'Matière');
    let date = '';
    let j;
    if (kind === 'devoir') {
      date = DATE.test(body.date) ? body.date : fail(400, 'Date invalide.');
      j = { type: oneOf(body.type, TYPES, 'Type'), note: str(body.note, 'Notes', { max: 1000, multi: true }) };
    } else if (kind === 'fiches') j = { cartes: liste(body.cartes, 200, 'Cartes').map((k) => ({ q: str(objet(k).q, 'Question', { min: 1, max: 1000, multi: true }), r: str(objet(k).r, 'Réponse', { min: 1, max: 1000, multi: true }) })) };
    else j = { questions: questions(body.questions) };
    if (rythme.blocked(user.id)) fail(429, 'Tu as beaucoup partagé d’un coup. Attends quelques minutes.');
    if (db.get('SELECT COUNT(*) n FROM partages WHERE class_id = ?', c.id).n >= 1000) fail(400, 'Cette classe a trop de partages : supprimes-en d’anciens.');
    rythme.hit(user.id);
    const id = uid();
    db.run('INSERT INTO partages VALUES (?,?,?,?,?,?,?,?,?)', id, c.id, user.id, kind, titre, matiere, date, JSON.stringify(j), now());
    const quoi = { devoir: j.type === 'controle' ? 'Contrôle noté' : 'Devoir noté', fiches: 'Nouvelles fiches', qcm: 'Nouveau QCM' }[kind];
    for (const m of db.all('SELECT user_id FROM members WHERE class_id = ? AND user_id <> ?', c.id, user.id)) notify(m.user_id, 'classe', `${quoi} dans ${c.name}`, `${user.prenom} : ${titre}`, kind === 'devoir' ? '/agenda' : `/travail?id=${c.id}`);
    pushClass(c.id, 'partages', { class_id: c.id });
    return { partage: sortie(db.get('SELECT p.*, c.name classe FROM partages p JOIN classes c ON c.id = p.class_id WHERE p.id = ?', id)) };
  };
  routes['DELETE /partages/:id'] = ({ user, p }) => {
    const x = db.get('SELECT p.*, c.creator_id FROM partages p JOIN classes c ON c.id = p.class_id WHERE p.id = ?', p.id);
    if (!x || (!isMember(x.class_id, user.id) && !user.admin)) fail(404, 'Déjà supprimé.');
    if (x.user_id !== user.id && x.creator_id !== user.id && !(user.admin || user.modo)) fail(403, 'Seul son auteur peut le supprimer.');
    db.run('DELETE FROM partages WHERE id = ?', x.id);
    pushClass(x.class_id, 'partages', { class_id: x.class_id });
    return {};
  };

  // ── quiz en direct : en mémoire, le temps d'une partie ──
  const salles = new Map();
  const dire = (s) => { for (const id of s.joueurs.keys()) push(id, 'quiz-etat', { id: s.id }); if (!s.joueurs.has(s.hote.id)) push(s.hote.id, 'quiz-etat', { id: s.id }); };
  const fermer = (s) => { clearTimeout(s.minuterie); clearTimeout(s.mort); salles.delete(s.id); };
  const salleDe = (id, user) => { const s = salles.get(id); if (!s || !isMember(s.classe, user.id)) fail(404, 'Ce quiz est terminé.'); return s; };
  function corriger(s) {
    if (s.etat !== 'question') return;
    clearTimeout(s.minuterie);
    s.etat = 'reponse';
    const q = s.questions[s.n];
    for (const j of s.joueurs.values()) {
      const r = j.rep;
      j.juste = !!r && q.reps[r.choix].ok;
      j.gain = j.juste ? Math.round(1000 - 500 * Math.min(1, r.temps / (s.duree * 1000))) : 0;
      j.score += j.gain;
      if (j.juste) j.bons += 1;
    }
    dire(s);
  }
  const vue = (s, user) => {
    const q = s.questions[s.n];
    const moi = s.joueurs.get(user.id);
    const rang = [...s.joueurs.values()].sort((a, b) => b.score - a.score || a.prenom.localeCompare(b.prenom));
    const revele = s.etat === 'reponse' || s.etat === 'fin';
    return {
      id: s.id, classe: s.classe, titre: s.titre, etat: s.etat, n: s.n, total: s.questions.length, duree: s.duree, hote: s.hote.id === user.id, nomHote: s.hote.prenom, joue: !!moi,
      reste: s.etat === 'question' ? Math.max(0, s.debut + s.duree * 1000 - now()) : 0,
      question: q && (s.etat === 'question' || s.etat === 'reponse') ? { t: q.t, exp: revele ? q.exp : '', reps: q.reps.map((r) => r.t), justes: revele ? q.reps.map((r) => r.ok) : null, votes: revele ? q.reps.map((_, i) => rang.filter((j) => j.rep?.choix === i).length) : null } : null,
      repondu: rang.filter((j) => j.rep).length, choix: moi?.rep?.choix ?? null, juste: revele ? moi?.juste ?? null : null, gain: revele ? moi?.gain ?? 0 : 0,
      joueurs: rang.map((j) => ({ id: j.id, prenom: j.prenom, nom: j.nom, couleur: j.couleur, score: s.etat === 'question' ? null : j.score, bons: j.bons })),
    };
  };
  const entrer = (s, u) => { if (!s.joueurs.has(u.id)) s.joueurs.set(u.id, { id: u.id, prenom: u.prenom, nom: u.nom, couleur: u.couleur, score: 0, bons: 0, rep: null }); };
  routes['POST /classes/:id/quiz'] = ({ user, p, body }) => {
    const c = classFor(p.id, user);
    const enCours = [...salles.values()].find((s) => s.classe === c.id && s.etat !== 'fin');
    if (enCours) fail(409, `Un quiz de ${enCours.hote.prenom} est déjà lancé dans cette classe.`);
    const s = { id: uid(), classe: c.id, titre: str(body.titre, 'Titre', { min: 1, max: 120 }), questions: questions(body.questions).slice(0, 30), duree: oneOf(body.duree, [10, 20, 30, 60], 'Durée'), hote: { id: user.id, prenom: user.prenom }, joueurs: new Map(), etat: 'salle', n: -1, debut: 0 };
    s.mort = setTimeout(() => { fermer(s); }, QUIZ_VIE);
    s.mort.unref();
    salles.set(s.id, s);
    for (const m of db.all('SELECT user_id FROM members WHERE class_id = ? AND user_id <> ?', c.id, user.id)) push(m.user_id, 'quiz', { id: s.id, titre: s.titre, classe: c.name, prenom: user.prenom });
    return { quiz: vue(s, user) };
  };
  routes['GET /classes/:id/quiz'] = ({ user, p }) => { const c = classFor(p.id, user); const s = [...salles.values()].find((x) => x.classe === c.id && x.etat !== 'fin'); return { quiz: s ? { id: s.id, titre: s.titre, nomHote: s.hote.prenom } : null }; };
  routes['GET /quiz/:id'] = ({ user, p }) => ({ quiz: vue(salleDe(p.id, user), user) });
  routes['POST /quiz/:id/rejoindre'] = ({ user, p }) => {
    const s = salleDe(p.id, user);
    if (s.etat === 'fin') fail(400, 'Ce quiz est terminé.');
    entrer(s, user);
    dire(s);
    return { quiz: vue(s, user) };
  };
  routes['POST /quiz/:id/suite'] = ({ user, p }) => {
    const s = salleDe(p.id, user);
    if (s.hote.id !== user.id) fail(403, 'C’est l’hôte qui fait avancer le quiz.');
    if (s.etat === 'question') corriger(s);
    else if (s.etat === 'salle' || s.etat === 'reponse') {
      if (s.etat === 'salle' && !s.joueurs.size) fail(400, 'Attends qu’au moins une personne rejoigne.');
      s.n += 1;
      if (s.n >= s.questions.length) { s.etat = 'fin'; clearTimeout(s.mort); s.mort = setTimeout(() => fermer(s), 15 * 60e3); s.mort.unref(); } else {
        s.etat = 'question';
        s.debut = now();
        for (const j of s.joueurs.values()) { j.rep = null; j.juste = null; j.gain = 0; }
        s.minuterie = setTimeout(() => corriger(s), s.duree * 1000);
        s.minuterie.unref();
      }
      dire(s);
    }
    return { quiz: vue(s, user) };
  };
  routes['POST /quiz/:id/reponse'] = ({ user, p, body }) => {
    const s = salleDe(p.id, user);
    const j = s.joueurs.get(user.id) || fail(403, 'Rejoins d’abord le quiz.');
    if (s.etat !== 'question' || body.n !== s.n) fail(409, 'Trop tard pour cette question.');
    if (j.rep) fail(409, 'Tu as déjà répondu.');
    if (!Number.isInteger(body.choix) || !s.questions[s.n].reps[body.choix]) fail(400, 'Réponse invalide.');
    j.rep = { choix: body.choix, temps: now() - s.debut };
    if ([...s.joueurs.values()].every((x) => x.rep)) corriger(s); else dire(s);
    return { quiz: vue(s, user) };
  };
  routes['DELETE /quiz/:id'] = ({ user, p }) => {
    const s = salleDe(p.id, user);
    if (s.hote.id !== user.id) fail(403, 'Seul l’hôte peut arrêter le quiz.');
    const vus = new Set([...s.joueurs.keys(), s.hote.id]);
    fermer(s);
    for (const id of vus) push(id, 'quiz-etat', { id: s.id });
    return {};
  };
}
