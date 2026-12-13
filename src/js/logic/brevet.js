// Le brevet. Barème 2026 : 40 % pour la moyenne de 3e, 60 % pour les épreuves finales.
// Les épreuves sont pondérées comme leurs anciens points (français 100, maths 100, histoire-géo 50, sciences 50, oral 100).
export const EPREUVES = [['francais', 'Français', 2], ['maths', 'Mathématiques', 2], ['hg', 'Histoire-géo et EMC', 1], ['sciences', 'Sciences', 1], ['oral', 'Oral', 2]];
export const MENTIONS = [[18, 'Très bien avec félicitations'], [16, 'Très bien'], [14, 'Bien'], [12, 'Assez bien'], [10, 'Admis']];
export const SOCLE = [['Français', 'francais'], ['Langues étrangères', 'langues'], ['Langages mathématiques, scientifiques et informatiques', 'maths'], ['Langages des arts et du corps', 'arts'], ['Méthodes et outils pour apprendre', 'methodes'], ['Formation de la personne et du citoyen', 'citoyen'], ['Systèmes naturels et techniques', 'systemes'], ['Représentations du monde et activité humaine', 'monde']];
export const NIVEAUX_SOCLE = [[10, 'Insuffisante'], [25, 'Fragile'], [40, 'Satisfaisante'], [50, 'Très bonne']];

export const moyenneEpreuves = (n) => EPREUVES.reduce((t, [k, , c]) => t + (n[k] ?? 10) * c, 0) / EPREUVES.reduce((t, [, , c]) => t + c, 0);
export const noteBrevet = (cc, n) => 0.4 * cc + 0.6 * moyenneEpreuves(n);
export const mentionDe = (note) => MENTIONS.find(([s0]) => note >= s0)?.[1] || 'Pas encore admis';
/** La moyenne qu'il faut aux épreuves pour atteindre un seuil. */
export const ilFaut = (cc, seuil) => (seuil - 0.4 * cc) / 0.6;

