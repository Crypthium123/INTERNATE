// Base de données locale (SQLite intégré à Node). Un seul fichier, hors du dossier synchronisé.
import { DatabaseSync } from 'node:sqlite';
import { mkdirSync, readdirSync, existsSync, unlinkSync } from 'node:fs';
import { join } from 'node:path';
import { homedir } from 'node:os';

export const DATA_DIR = process.env.INTERNATE_DATA || join(homedir(), '.internate');

const SCHEMA = `
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY, email TEXT NOT NULL UNIQUE, pass TEXT NOT NULL, recovery TEXT NOT NULL,
  prenom TEXT NOT NULL, nom TEXT NOT NULL, bio TEXT NOT NULL DEFAULT '', filiere TEXT NOT NULL DEFAULT '', annee TEXT NOT NULL DEFAULT '',
  couleur INTEGER NOT NULL DEFAULT 0, admin INTEGER NOT NULL DEFAULT 0, created INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS sessions (
  token TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, expires INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS classes (
  id TEXT PRIMARY KEY, name TEXT NOT NULL, code TEXT NOT NULL UNIQUE, creator_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, created INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS members (
  class_id TEXT NOT NULL REFERENCES classes(id) ON DELETE CASCADE, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  joined INTEGER NOT NULL, seen INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (class_id, user_id));
CREATE TABLE IF NOT EXISTS messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT, class_id TEXT NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, text TEXT NOT NULL, created INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS messages_class ON messages(class_id, id);
CREATE TABLE IF NOT EXISTS courses (
  id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, title TEXT NOT NULL, filiere TEXT NOT NULL, annee TEXT NOT NULL,
  specialite TEXT NOT NULL DEFAULT '', matiere TEXT NOT NULL, visibility TEXT NOT NULL, class_id TEXT REFERENCES classes(id) ON DELETE SET NULL,
  description TEXT NOT NULL DEFAULT '', content TEXT NOT NULL DEFAULT '', link TEXT NOT NULL DEFAULT '', created INTEGER NOT NULL, updated INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS files (
  id TEXT PRIMARY KEY, course_id TEXT NOT NULL REFERENCES courses(id) ON DELETE CASCADE, name TEXT NOT NULL, mime TEXT NOT NULL, size INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS comments (
  id INTEGER PRIMARY KEY AUTOINCREMENT, course_id TEXT NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, text TEXT NOT NULL, created INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS comments_course ON comments(course_id, id);
CREATE TABLE IF NOT EXISTS progress (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, course_id TEXT NOT NULL REFERENCES courses(id) ON DELETE CASCADE, PRIMARY KEY (user_id, course_id));
CREATE TABLE IF NOT EXISTS xp_log (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, action TEXT NOT NULL, ref TEXT NOT NULL, day TEXT NOT NULL, points INTEGER NOT NULL,
  PRIMARY KEY (user_id, action, ref));
CREATE TABLE IF NOT EXISTS notifications (
  id INTEGER PRIMARY KEY AUTOINCREMENT, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, type TEXT NOT NULL,
  title TEXT NOT NULL, body TEXT NOT NULL, url TEXT NOT NULL DEFAULT '', read INTEGER NOT NULL DEFAULT 0, created INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS quiz_results (
  id INTEGER PRIMARY KEY AUTOINCREMENT, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, title TEXT NOT NULL, score INTEGER NOT NULL, total INTEGER NOT NULL, created INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS store (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, key TEXT NOT NULL, json TEXT NOT NULL, updated INTEGER NOT NULL, PRIMARY KEY (user_id, key));
CREATE TABLE IF NOT EXISTS partages (
  id TEXT PRIMARY KEY, class_id TEXT NOT NULL REFERENCES classes(id) ON DELETE CASCADE, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  kind TEXT NOT NULL, titre TEXT NOT NULL, matiere TEXT NOT NULL, date TEXT NOT NULL DEFAULT '', json TEXT NOT NULL, created INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS partages_class ON partages(class_id, created);
CREATE TABLE IF NOT EXISTS reports (
  id INTEGER PRIMARY KEY AUTOINCREMENT, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, kind TEXT NOT NULL, target TEXT NOT NULL,
  excerpt TEXT NOT NULL, reason TEXT NOT NULL, created INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS sanctions (
  id INTEGER PRIMARY KEY AUTOINCREMENT, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, type TEXT NOT NULL, raison TEXT NOT NULL,
  jusqua INTEGER NOT NULL DEFAULT 0, par TEXT NOT NULL, lu INTEGER NOT NULL DEFAULT 0, created INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS journal (
  id INTEGER PRIMARY KEY AUTOINCREMENT, par TEXT NOT NULL, nom TEXT NOT NULL, action TEXT NOT NULL, cible TEXT NOT NULL, detail TEXT NOT NULL, personne TEXT NOT NULL, created INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS moderation (cle TEXT PRIMARY KEY, json TEXT NOT NULL);
`;
/** Colonnes ajoutées après coup : les bases déjà créées les reçoivent au démarrage. */
const COLONNES = { users: ['modo', 'banni', 'muet', 'vu'], courses: ['masque'], comments: ['masque'], messages: ['masque'] };

export function openDb(dir = DATA_DIR) {
  mkdirSync(join(dir, 'fichiers'), { recursive: true });
  const sql = new DatabaseSync(join(dir, 'internate.db'));
  sql.exec('PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON; PRAGMA busy_timeout=4000;');
  sql.exec(SCHEMA);
  for (const [t, l] of Object.entries(COLONNES)) {
    const la = sql.prepare(`PRAGMA table_info(${t})`).all().map((c) => c.name);
    for (const c of l) if (!la.includes(c)) sql.exec(`ALTER TABLE ${t} ADD COLUMN ${c} INTEGER NOT NULL DEFAULT 0`);
  }
  const cache = new Map();
  const prep = (q) => { let s = cache.get(q); if (!s) cache.set(q, (s = sql.prepare(q))); return s; };
  return {
    sql, dir, files: join(dir, 'fichiers'),
    get: (q, ...a) => prep(q).get(...a),
    all: (q, ...a) => prep(q).all(...a),
    run: (q, ...a) => prep(q).run(...a),
    tx(fn) { sql.exec('BEGIN IMMEDIATE'); try { const r = fn(); sql.exec('COMMIT'); return r; } catch (e) { sql.exec('ROLLBACK'); throw e; } },
    close: () => sql.close(),
  };
}

/** Une sauvegarde par jour, 7 conservées. */
export function backup(db) {
  const dir = join(db.dir, 'sauvegardes');
  mkdirSync(dir, { recursive: true });
  const file = join(dir, `internate-${dayKey()}.db`);
  if (!existsSync(file)) db.sql.exec(`VACUUM INTO '${file.replace(/'/g, "''")}'`);
  const old = readdirSync(dir).filter((f) => /^internate-.*\.db$/.test(f)).sort().slice(0, -7);
  for (const f of old) unlinkSync(join(dir, f));
}

export function dayKey(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
