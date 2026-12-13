// Dialogue avec le serveur local.
export class ApiError extends Error { constructor(status, message) { super(message); this.status = status; } }

async function call(method, path, body) {
  let r;
  try {
    r = await fetch(`/api${path}`, { method, headers: { 'X-Internate': '1', ...(body !== undefined && !(body instanceof Blob) ? { 'Content-Type': 'application/json' } : {}) }, body: body === undefined ? undefined : body instanceof Blob ? body : JSON.stringify(body) });
  } catch { throw new ApiError(0, 'Le serveur Internate ne répond pas. Vérifie qu’il est bien lancé.'); }
  let data = null;
  try { data = await r.json(); } catch { /* réponse non JSON */ }
  if (!r.ok) throw new ApiError(r.status, data?.error || 'Le serveur Internate ne répond pas correctement.');
  return data;
}
export const api = {
  get: (p) => call('GET', p), post: (p, b = {}) => call('POST', p, b), put: (p, b) => call('PUT', p, b), patch: (p, b) => call('PATCH', p, b), del: (p) => call('DELETE', p),
};

// ── temps réel ──
let source;
const TYPES = ['message', 'message-supprime', 'notification', 'lu', 'classes', 'cours', 'commentaire', 'xp', 'partages', 'quiz', 'quiz-etat', 'moderation', 'messages-revus'];
export const bus = new EventTarget();
/** on('cours', (data) => …) : réagit aux changements faits par les autres, dans d'autres onglets ou sur d'autres appareils. */
export const on = (type, fn) => bus.addEventListener(type, (e) => fn(e.detail));
export function ecouter(reprise = false) {
  if (source) return;
  source = new EventSource('/api/events');
  let coupe = reprise === true;
  for (const t of TYPES) source.addEventListener(t, (e) => bus.dispatchEvent(new CustomEvent(t, { detail: JSON.parse(e.data) })));
  source.onopen = () => { bus.dispatchEvent(new Event('en-ligne')); if (coupe) { coupe = false; bus.dispatchEvent(new Event('reconnexion')); } };
  source.onerror = () => { coupe = true; bus.dispatchEvent(new Event('hors-ligne')); if (source?.readyState === EventSource.CLOSED) { source = null; setTimeout(reprendre, 3000); } };
  addEventListener('pagehide', () => { source?.close(); source = null; });
  addEventListener('pageshow', (e) => { if (e.persisted) location.reload(); });
}

/** Le serveur a refusé le flux : soit il redémarre, soit la session est fermée. */
async function reprendre() {
  try {
    const { user } = await api.get('/me');
    if (user) ecouter(true);
    else location.replace(`/connexion?suite=${encodeURIComponent(location.pathname + location.search)}`);
  } catch { setTimeout(reprendre, 3000); }
}
