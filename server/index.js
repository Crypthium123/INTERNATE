// Démarrage : node server/index.js [--reseau] [--port 3210] [--ouvrir]
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { networkInterfaces } from 'node:os';
import { spawn } from 'node:child_process';
import { openDb, backup, DATA_DIR } from './db.js';
import { createApp, DIST } from './app.js';

const args = process.argv.slice(2);
// En ligne (hébergeur en HTTPS) : INTERNATE_EN_LIGNE=1, INTERNATE_ADMIN=ton@email (seul admin possible), INTERNATE_HOTE=nom.du.site (facultatif).
const enLigne = args.includes('--en-ligne') || process.env.INTERNATE_EN_LIGNE === '1' ? { admin: String(process.env.INTERNATE_ADMIN || '').trim().toLowerCase(), hote: String(process.env.INTERNATE_HOTE || '').trim().toLowerCase() } : null;
if (enLigne && !enLigne.admin) console.warn('\n  Attention : INTERNATE_ADMIN n’est pas défini, personne ne pourra être administrateur.\n');
const lan = args.includes('--reseau') || !!enLigne;
const asked = args.indexOf('--port');
const port = (asked >= 0 && Number(args[asked + 1])) || Number(process.env.PORT) || 3210;
const ouvrir = () => { if (args.includes('--ouvrir') && process.platform === 'win32') spawn('cmd', ['/c', 'start', '', `http://localhost:${port}`], { stdio: 'ignore', detached: true }).unref(); };

if (!args.includes('--api') && !existsSync(join(DIST, 'index.html'))) {
  console.error('\n  Le site n’est pas encore construit. Lance d’abord :  npm install  puis  npm run build\n');
  process.exit(1);
}

const db = openDb();
const daily = () => { try { backup(db); } catch (e) { console.error('Sauvegarde impossible :', e.message); } };
daily();
setInterval(daily, 6 * 3600e3).unref();

const { server } = createApp(db, { lan, enLigne });
server.on('error', (e) => {
  if (e.code !== 'EADDRINUSE') throw e;
  console.log(`\n  Internate tourne déjà, ou le port ${port} est pris par un autre logiciel : http://localhost:${port}\n`);
  ouvrir();
  setTimeout(() => process.exit(1), 800);
});
server.listen(port, lan ? undefined : '127.0.0.1', () => {
  if (enLigne) { console.log(`Internate en ligne, port ${port}`); return; }
  console.log(`\n  Internate est prêt :  http://localhost:${port}`);
  if (lan) for (const n of Object.values(networkInterfaces()).flat()) if (n.family === 'IPv4' && !n.internal) console.log(`  Sur ton réseau     :  http://${n.address}:${port}`);
  console.log(`  Données            :  ${DATA_DIR}\n\n  Ferme cette fenêtre pour arrêter.\n`);
  ouvrir();
});
const stop = () => { server.close(); server.closeAllConnections(); db.close(); process.exit(0); };
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
