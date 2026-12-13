// Trouver une vidéo en français qui explique un sujet : une recherche YouTube bien tournée.
// Rien n'est envoyé tant que l'élève ne clique pas.
const CHAINES = {
  mathematiques: ['Yvan Monka'],
  'physique-chimie': ['Paul Olivier'],
  philosophie: ['Le Précepteur'],
  'histoire-geo': ['Nota Bene'],
};
const MOTS = { anglais: 'cours anglais', espagnol: 'cours espagnol', allemand: 'cours allemand' };

/** Adresse d'une recherche YouTube en français. */
export function lienVideo(sujet, matiere = '', chaine = '') {
  const q = [sujet, chaine || (MOTS[matiere] ?? 'explication cours')].filter(Boolean).join(' ').replace(/[_^]/g, '').replace(/[$\\{}]/g, ' ').replace(/\s+/g, ' ').trim();
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}&hl=fr&gl=FR`;
}
/** Les recherches proposées : la générale, puis des chaînes connues pour bien expliquer. */
export const recherchesVideo = (sujet, matiere) => [['Trouver une vidéo', lienVideo(sujet, matiere)], ...[...(CHAINES[matiere] || []), 'Les Bons Profs'].map((c) => [c, lienVideo(sujet, matiere, c)])];
