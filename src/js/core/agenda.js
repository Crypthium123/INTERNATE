// L'agenda d'un élève, complété par les devoirs notés dans ses classes.
import { api } from './api.js';
import { ouvrir } from './store.js';

const tab = (x) => (Array.isArray(x) ? x : []);
/** Ouvre l'agenda et y range les devoirs de classe. Renvoie { data, sauver }. */
export async function ouvrirAgenda(user) {
  const store = await ouvrir('agenda', user, {});
  const d = store.data && typeof store.data === 'object' ? store.data : {};
  const data = { ...d, devoirs: tab(d.devoirs), cours: tab(d.cours), ics: tab(d.ics), ignores: tab(d.ignores) };
  const sauver = () => store.save(data);
  try {
    const { partages } = await api.get('/partages?kind=devoir');
    const ids = new Set(partages.map((p) => p.id));
    let change = false;
    for (const p of partages) {
      const x = data.devoirs.find((k) => k.src === p.id);
      if (x) { if (x.titre !== p.titre || x.date !== p.date) { Object.assign(x, { titre: p.titre, date: p.date }); change = true; } } else if (!data.ignores.includes(p.id)) { data.devoirs.push({ id: `c${p.id}`, src: p.id, classe: p.classe, par: p.author?.prenom || '', fait: false, titre: p.titre, type: p.type, matiere: p.matiere, date: p.date, note: p.note || '' }); change = true; }
    }
    const avant = data.devoirs.length;
    if (partages.length < 300) data.devoirs = data.devoirs.filter((x) => !x.src || x.fait || ids.has(x.src));
    if (change || data.devoirs.length !== avant) sauver();
  } catch { /* hors ligne : on garde ce qu'on a */ }
  return { data, sauver };
}
