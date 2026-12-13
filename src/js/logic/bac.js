// Le bac, session 2027 : coefficients officiels (total 100).
const commun = [['hg', 'Histoire-géographie', 6], ['lva', 'Langue vivante A', 6], ['lvb', 'Langue vivante B', 6]];
export const EPREUVES = {
  generale: [...commun.map((x) => [...x, 'cc']), ['sci', 'Enseignement scientifique', 6, 'cc'], ['eps', 'EPS', 6, 'cc'], ['emc', 'EMC', 2, 'cc'], ['spe3', 'Spécialité arrêtée en fin de première', 8, 'cc'],
    ['fre', 'Français, écrit', 5, 'ant'], ['fro', 'Français, oral', 5, 'ant'], ['mat', 'Mathématiques', 2, 'ant'], ['phi', 'Philosophie', 8, 'fin'], ['spe1', 'Spécialité 1', 16, 'fin'], ['spe2', 'Spécialité 2', 16, 'fin'], ['go', 'Grand oral', 8, 'fin']],
  technologique: [...commun.map((x) => [...x, 'cc']), ['sci', 'Mathématiques', 6, 'cc'], ['eps', 'EPS', 6, 'cc'], ['emc', 'EMC', 2, 'cc'], ['spe3', 'Spécialité arrêtée en fin de première', 8, 'cc'],
    ['fre', 'Français, écrit', 5, 'ant'], ['fro', 'Français, oral', 5, 'ant'], ['mat', 'Mathématiques, épreuve anticipée', 2, 'ant'], ['phi', 'Philosophie', 4, 'fin'], ['spe1', 'Spécialité 1', 16, 'fin'], ['spe2', 'Spécialité 2', 16, 'fin'], ['go', 'Grand oral', 12, 'fin']],
};
export const GROUPES = { cc: ['Contrôle continu', 'Ta moyenne de première et de terminale.'], ant: ['Épreuves de première', null], fin: ['Épreuves de terminale', null] };
export const MENTIONS = [[18, 'Très bien, félicitations du jury'], [16, 'Mention très bien'], [14, 'Mention bien'], [12, 'Mention assez bien'], [10, 'Bac obtenu'], [8, 'Rattrapage'], [0, 'Refusé']];
export const mention = (m) => MENTIONS.find(([s]) => m >= s)[1];
/** Bilan : notes connues (sur 20, ou null). `moyenne` porte sur ce qui est connu. */
export function bilan(voie, notes) {
  const l = EPREUVES[voie];
  const ok = l.filter(([k]) => Number.isFinite(notes[k]));
  const points = ok.reduce((a, [k, , c]) => a + notes[k] * c, 0);
  const coef = ok.reduce((a, [, , c]) => a + c, 0);
  return { points, coef, reste: 100 - coef, moyenne: coef ? points / coef : null };
}
/** Moyenne à avoir sur tout ce qui reste pour atteindre un objectif ; null si tout est passé. */
export const necessaire = (b, objectif) => (b.reste > 0 ? (objectif * 100 - b.points) / b.reste : null);
