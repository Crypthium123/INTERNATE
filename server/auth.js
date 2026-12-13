// Mots de passe, sessions et limitation des tentatives.
import { randomBytes, scrypt, timingSafeEqual, createHash, randomUUID, randomInt } from 'node:crypto';
import { promisify } from 'node:util';

const scryptAsync = promisify(scrypt);
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const DAYS = 30;

export const uid = () => randomUUID().replace(/-/g, '').slice(0, 20);
export const code = (n) => Array.from({ length: n }, () => ALPHABET[randomInt(ALPHABET.length)]).join('');

export async function hash(secret) {
  const salt = randomBytes(16);
  return `${salt.toString('hex')}:${(await scryptAsync(secret, salt, 64)).toString('hex')}`;
}
export async function verify(secret, stored) {
  const [salt, key] = String(stored || '').split(':');
  const attendu = Buffer.from(key || '', 'hex');
  const got = await scryptAsync(String(secret).slice(0, 1024), Buffer.from(salt || '', 'hex'), 64);
  return attendu.length === got.length && timingSafeEqual(got, attendu);
}
/** Empreinte comparée quand le compte n'existe pas, pour ne rien révéler par le temps de réponse. */
export const DUMMY = await hash('utilisateur-inexistant');

const digest = (t) => createHash('sha256').update(t).digest('hex');

export function createSession(db, userId) {
  const token = randomBytes(32).toString('base64url');
  db.run('DELETE FROM sessions WHERE expires < ?', Date.now());
  db.run('INSERT INTO sessions VALUES (?,?,?)', digest(token), userId, Date.now() + DAYS * 864e5);
  return `internate=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${DAYS * 86400}`;
}
export const CLEAR = 'internate=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0';

const readToken = (req) => /(?:^|;\s*)internate=([\w-]+)/.exec(req.headers.cookie || '')?.[1];
export function sessionUser(db, req) {
  const t = readToken(req);
  return t ? db.get('SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token = ? AND s.expires > ?', digest(t), Date.now()) : undefined;
}
export function dropSession(db, req) { const t = readToken(req); if (t) db.run('DELETE FROM sessions WHERE token = ?', digest(t)); }
export function dropOtherSessions(db, req, userId) { db.run('DELETE FROM sessions WHERE user_id = ? AND token <> ?', userId, digest(readToken(req) || '')); }

/** Limiteur : au plus `max` essais par fenêtre de `ms`. */
export function limiter(max, ms) {
  const hits = new Map();
  // Ménage régulier : la mémoire ne grossit pas, même face à des milliers d'adresses.
  const menage = () => { const t = Date.now() - ms; for (const [k, a] of hits) { const r = a.filter((x) => x > t); if (r.length) hits.set(k, r); else hits.delete(k); } };
  setInterval(menage, Math.max(ms, 60e3)).unref();
  return {
    blocked(k) { const a = (hits.get(k) || []).filter((t) => t > Date.now() - ms); if (a.length) hits.set(k, a); else hits.delete(k); return a.length >= max; },
    hit(k) { if (hits.size > 50000) menage(); if (hits.size > 50000) hits.clear(); hits.set(k, [...(hits.get(k) || []), Date.now()].slice(-max * 2)); },
    reset(k) { hits.delete(k); },
  };
}
