// Mémoire du Coach : chaque réponse d'entraînement, sur tous les outils, nourrit la séance du jour.
import { ouvrir } from './store.js';
import { noter, vierge } from '../logic/coach.js';

let ouvert = null;
let qui;
/** L'espace de données du Coach (dans le navigateur, et sur le compte si l'on est connecté). */
export function memoireCoach(user) {
  if (!ouvert || qui !== (user?.id || '')) { qui = user?.id || ''; ouvert = ouvrir('coach', user, vierge()); }
  return ouvert;
}
/** Enregistre une réponse. N'échoue jamais : au pire, la réponse n'est pas comptée. */
export async function enregistrer(user, outil, mat, juste) {
  try {
    const st = await memoireCoach(user);
    const d = st.data && typeof st.data === 'object' && !Array.isArray(st.data) ? st.data : vierge();
    st.save(noter(d, outil, mat, juste, Date.now()));
    dispatchEvent(new CustomEvent('coach'));
  } catch (e) { console.warn('Coach :', e); }
}
