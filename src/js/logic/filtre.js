// Le filtre de mots : reconnaît un mot interdit malgré les accents, les majuscules et les lettres répétées.
export const MOTS_DE_BASE = ['connard', 'connards', 'connasse', 'connasses', 'salope', 'salopes', 'salaud', 'pute', 'putes', 'fdp', 'ntm', 'tg', 'fils de pute', 'nique ta mere', 'enculé', 'enculés', 'pédé', 'pd', 'tapette', 'négro', 'bougnoule', 'youpin', 'bâtard', 'suicide toi', 'va te pendre', 'va mourir', 'kys'];

const CHIFFRES = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', '@': 'a', $: 's' };
export const norme = (m) => m.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/œ/g, 'oe').replace(/(?<=[a-z])[013457@$]|[013457@$](?=[a-z])/g, (c) => CHIFFRES[c]).replace(/(.)\1{2,}/g, '$1');
const decouper = (texte) => [...texte.matchAll(/[\p{L}\p{N}@$]+/gu)].map((x) => ({ a: x.index, b: x.index + x[0].length, n: norme(x[0]) }));

/** Les passages interdits : [{ a, b, mot }]. */
export function trouver(texte, mots) {
  const l = decouper(texte);
  const out = [];
  for (const mot of mots) {
    const w = decouper(mot).map((x) => x.n);
    if (!w.length) continue;
    for (let i = 0; i + w.length <= l.length; i++) if (w.every((x, k) => l[i + k].n === x)) out.push({ a: l[i].a, b: l[i + w.length - 1].b, mot });
  }
  return out.sort((x, y) => x.a - y.a);
}
export function masquer(texte, mots) {
  let s = [...texte.split('')];
  for (const { a, b } of trouver(texte, mots)) for (let i = a; i < b; i++) if (s[i] !== ' ') s[i] = '•';
  return s.join('');
}
