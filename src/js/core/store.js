// Données des outils : enregistrées dans le navigateur tout de suite, puis sur le compte (donc retrouvées sur un autre appareil).
import { api } from './api.js';

/**
 * Ouvre un espace de données. Renvoie { data, save(data) }.
 * Sans compte, tout reste dans le navigateur ; à la première connexion, ces données rejoignent le compte s'il est vide.
 */
export async function ouvrir(key, user, defaut) {
  const local = `internate:${user ? user.id : 'invite'}:${key}`;
  const lire = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
  let cur = lire(local);
  if (user) {
    try {
      const r = await api.get(`/store/${key}`);
      if (r.data !== null && (!cur || r.updated >= cur.t)) cur = { d: r.data, t: r.updated };
      else if (r.data === null && !cur) {
        const inv = lire(`internate:invite:${key}`);
        if (inv) { cur = inv; localStorage.removeItem(`internate:invite:${key}`); }
      }
    } catch { /* serveur injoignable : on travaille avec la copie locale */ }
  }
  let timer;
  let enAttente = null;
  const envoyer = () => {
    clearTimeout(timer);
    if (enAttente === null || !user) return;
    const d = enAttente;
    enAttente = null;
    api.put(`/store/${key}`, { data: d }).catch(() => {});
  };
  addEventListener('pagehide', () => {
    if (enAttente !== null && user) fetch(`/api/store/${key}`, { method: 'PUT', keepalive: JSON.stringify(enAttente).length < 60000, headers: { 'X-Internate': '1', 'Content-Type': 'application/json' }, body: JSON.stringify({ data: enAttente }) }).catch(() => {});
    enAttente = null;
  });
  return {
    data: cur?.d ?? defaut,
    save(d) {
      this.data = d;
      try { localStorage.setItem(local, JSON.stringify({ d, t: Date.now() })); } catch { /* stockage du navigateur plein : le compte garde la donnée */ }
      enAttente = d;
      clearTimeout(timer);
      timer = setTimeout(envoyer, 500);
    },
  };
}
