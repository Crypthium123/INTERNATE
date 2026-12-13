import { h, liste, champ, fenetre, occupe } from './dom.js';
import { api } from './api.js';

/** Ouvre la salle d'un quiz en direct pour une classe. */
export function lancerQuiz(classe, titre, questions) {
  const duree = liste([['10', '10 secondes'], ['20', '20 secondes'], ['30', '30 secondes'], ['60', '1 minute']], '20');
  const b = h('button', { class: 'btn plein', type: 'button', onclick: () => occupe(b, async () => { const { quiz } = await api.post(`/classes/${encodeURIComponent(classe.id)}/quiz`, { titre: titre.slice(0, 120), duree: Number(duree.value), questions: questions.slice(0, 30).map((q) => ({ t: q.t, exp: q.exp || '', reps: q.reps.map((r) => ({ t: r.t, ok: !!r.ok })) })) }); location.href = `/quiz?id=${quiz.id}`; }) }, 'Ouvrir la salle');
  fenetre(titre, h('div', { class: 'form' }, h('p', {}, `${classe.name} est prévenue dès que tu ouvres la salle.`), champ('Temps par question', duree)), { pied: [b] });
}
