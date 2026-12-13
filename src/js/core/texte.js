/** Minuscules sans accents, pour comparer et chercher. */
export const sansAccent = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
