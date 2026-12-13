// Serveur HTTP : API + fichiers du site (dossier dist).
import { createServer } from 'node:http';
import { createReadStream, statSync } from 'node:fs';
import { join, extname, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createApi } from './api.js';

export const DIST = fileURLToPath(new URL('../dist/', import.meta.url));
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png',
  '.wasm': 'application/wasm', '.zip': 'application/zip', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf', '.txt': 'text/plain; charset=utf-8',
};
const CSP = "default-src 'self'; img-src 'self' data: blob: https://i.ytimg.com https://upload.wikimedia.org; style-src 'self' 'unsafe-inline'; font-src 'self' data:; frame-src 'self' https://www.youtube-nocookie.com; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'self'; worker-src 'self'; manifest-src 'self'";
// En-têtes de sécurité ajoutés à toutes les pages.
const SURS = {
  'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'same-origin', 'X-Frame-Options': 'SAMEORIGIN', 'Cross-Origin-Opener-Policy': 'same-origin', 'Cross-Origin-Resource-Policy': 'same-origin',
  'Permissions-Policy': 'camera=(), geolocation=(), payment=(), usb=(), serial=(), bluetooth=(), interest-cohort=()', 'X-Permitted-Cross-Domain-Policies': 'none',
};

// Anciennes adresses du site → nouvelles : les vieux favoris continuent de marcher.
const OLD = {
  '/dashboard/connected_internate.html': '/tableau-de-bord', '/courses/Ressources_ex.html': '/cours', '/auth/Login_Internate.html': '/connexion', '/auth/Register_internate.html': '/inscription', '/auth/forgot-password.html': '/mot-de-passe',
  '/legal/Legal.html': '/legal', '/help/': '/aide', '/help': '/aide', '/help/index.html': '/aide', '/classes/': '/classes', '/classes/index.html': '/classes', '/profile/': '/profil', '/profile/index.html': '/profil', '/admin/': '/admin', '/admin/index.html': '/admin',
  '/outils/': '/outils',
  '/tools/Analyseur_Texte.html': '/outils/analyseur', '/tools/Calculateur_Moyenne.html': '/outils/moyenne', '/tools/Calculatrice_Scientifique.html': '/outils/calculatrice', '/tools/Conjugueur_Francais.html': '/outils/conjugueur', '/tools/Convertisseur_Unites.html': '/outils/convertisseur',
  '/tools/Fabricateur_Fiches.html': '/outils/fiches', '/tools/Generateur_Citations.html': '/outils/citations', '/tools/Generateur_QCM.html': '/outils/qcm', '/tools/Minuteur_Pomodoro.html': '/outils/pomodoro', '/tools/Redacteur_Plan.html': '/outils/plan', '/tools/Tableau_Blanc.html': '/outils/tableau-blanc',
};

export function createApp(db, { dist = DIST, lan = false, enLigne = null } = {}) {
  const api = createApi(db, { enLigne });
  if (enLigne) lan = true;
  const stat = (p) => { try { const s = statSync(p); return s.isFile() ? s : null; } catch { return null; } };

  function serve(req, res, path, status = 200) {
    const st = stat(path);
    const etag = `"${st.size.toString(36)}-${Math.round(st.mtimeMs).toString(36)}"`;
    const ext = extname(path);
    const h = {
      ...SURS, 'Content-Type': TYPES[ext] || 'application/octet-stream', ETag: etag,
      'Cache-Control': path.includes(`${sep}assets${sep}`) ? 'public, max-age=31536000, immutable' : 'no-cache',
    };
    if (ext === '.html') h['Content-Security-Policy'] = CSP;
    if (enLigne) h['Strict-Transport-Security'] = 'max-age=31536000';
    if (status === 200 && req.headers['if-none-match'] === etag) { res.writeHead(304, h); res.end(); return; }
    h['Content-Length'] = st.size;
    res.writeHead(status, h);
    if (req.method === 'HEAD') { res.end(); return; }
    createReadStream(path).on('error', () => res.destroy()).pipe(res);
  }
  const text = (res, status, msg) => { res.writeHead(status, { ...SURS, 'Content-Type': 'text/plain; charset=utf-8' }); res.end(msg); };

  const server = createServer((req, res) => {
    let url;
    try { url = new URL(req.url, 'http://localhost'); } catch { return text(res, 400, 'Adresse invalide'); }
    // Protection contre le « DNS rebinding » : hors mode réseau, seul localhost est servi.
    const host = (req.headers.host || '').replace(/:\d+$/, '');
    if (!lan && !['localhost', '127.0.0.1', '[::1]'].includes(host)) return text(res, 403, 'Accès refusé');
    const { origin } = req.headers;
    if (enLigne?.hote && host !== enLigne.hote) return text(res, 403, 'Accès refusé');
    if (origin && req.method !== 'GET' && origin !== `${enLigne ? 'https' : 'http'}://${req.headers.host}`) return text(res, 403, 'Origine refusée');
    if (url.pathname.startsWith('/api/')) return api.handle(req, res, url);
    if (!['GET', 'HEAD'].includes(req.method)) return text(res, 405, 'Méthode refusée');
    if (Object.hasOwn(OLD, url.pathname)) { res.writeHead(302, { ...SURS, Location: OLD[url.pathname] }); return res.end(); }
    let path;
    try { path = normalize(decodeURIComponent(url.pathname)); } catch { return text(res, 400, 'Adresse invalide'); }
    const full = join(dist, path);
    if (path.includes('\0') || !full.startsWith(dist)) return text(res, 403, 'Accès refusé');
    for (const c of [full, `${full}.html`, join(full, 'index.html')]) if (stat(c)) return serve(req, res, c);
    const nf = join(dist, '404.html');
    return stat(nf) ? serve(req, res, nf, 404) : text(res, 404, 'Page introuvable');
  });
  // Contre les connexions lentes qui monopolisent le serveur (« slowloris »).
  server.headersTimeout = 20e3;
  server.requestTimeout = 10 * 60e3;
  server.keepAliveTimeout = 5e3;
  server.maxHeadersCount = 100;
  server.on('close', () => api.close());
  return { server, api };
}
