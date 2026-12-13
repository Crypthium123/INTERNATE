// Lecture d'un texte : syllabes, rimes, répétitions, champs lexicaux, longueur des phrases.
import { sansAccent } from '../core/texte.js';

const VO = 'aeiouyàâäéèêëîïôöùûüœæ';
const estV = (c) => VO.includes(c);
/** Nombre de syllabes d'un vers, avec les règles de la poésie : le e muet s'élide devant voyelle et en fin de vers. */
export function syllabes(vers) {
  const mots = vers.toLowerCase().replace(/[’']/g, '').match(/[a-zàâäéèêëîïôöùûüœæç]+/g) || [];
  let n = 0;
  mots.forEach((m, i) => {
    const w = m.replace(/qu/g, 'k').replace(/gu(?=[eéèêiy])/g, 'g');
    const suivant = mots[i + 1] || '';
    let k = (w.match(/[aeiouyàâäéèêëîïôöùûüœæ]+/g) || []).length;
    // deux voyelles qui ne se fondent pas
    k += (w.match(/é[aoui](?!i)|[aeo]ï|ïe|éi|[ouae]ë|(?:[bcdfgptv][rl])i[eaoéè](?!nt$|$)|éo|aé|oé|ayo?[na]/g) || []).length;
    const muet = /[^aeiouyàâäéèêëîïôöùûüœæ]e(s)?$/.test(w) || /[^aeiouyàâäéèêëîïôöùûüœæ]ent$/.test(w) && VERBE_ENT.test(w) || /[éiuy]e(s)?$/.test(w) && /[éiu]e(s)?$/.test(w);
    const ve = /[éiu]e(s|nt)?$/.test(w);
    if (ve) { /* ée, ie, ue : déjà compté une seule fois */ if (/ée(s)?$/.test(w)) k -= (w.match(/é[aoui](?!i)/g) || []).length ? 0 : 0; } else if (muet && k > 1 && (i === mots.length - 1 || (/e$/.test(w) && (estV(suivant[0]) || /^h(?:omme|eure|erbe|iver|ist|abit|um|orreur|onneur|ier|élas)/.test(suivant))))) k -= 1;
    n += Math.max(k, /[aeiouyàâäéèêëîïôöùûüœæ]/.test(w) ? 1 : 0);
  });
  return n;
}
const VERBE_ENT = /(?:aient|èrent|[^m]ent)$/;
export const METRES = { 5: 'pentasyllabe', 6: 'hexasyllabe', 7: 'heptasyllabe', 8: 'octosyllabe', 9: 'ennéasyllabe', 10: 'décasyllabe', 11: 'hendécasyllabe', 12: 'alexandrin' };
/** Le son de la fin d'un vers, simplifié. */
export function sonFinal(vers) {
  let m = (vers.toLowerCase().match(/[a-zàâäéèêëîïôöùûüœæç]+/g) || []).at(-1) || '';
  m = m.replace(/(?<=[^s])s$|x$/g, '').replace(/([^aeiouyéèê])e$/, '$1').replace(/ent$/, (x) => (/(aient|èrent)$/.test(m) ? '' : x)).replace(/aient$|ais$|ait$|ai$|et$/, 'è').replace(/(er|ez)$/, 'é').replace(/ée$/, 'é').replace(/eaux?$|aux?$|ot$|os$|op$/, 'o').replace(/oi[tsxde]$/, 'oi').replace(/ou[txse]$/, 'ou').replace(/an[tcdsg]?$|am[ps]?$|en[tdsg]?$|em[ps]?$/, 'an').replace(/on[tdsc]?$|om[bps]?$/, 'on').replace(/ain[st]?$|ein[st]?$|in[st]?$|im$|aim$/, 'in').replace(/eu[xrt]$/, (x) => (x === 'eur' ? x : 'eu')).replace(/i[ets]$/, 'i').replace(/u[ets]$/, 'u').replace(/[td]$/, '').replace(/ph/g, 'f').replace(/qu?/g, 'k').replace(/ll/g, 'l').replace(/ss|ç/g, 's').replace(/â/g, 'a').replace(/ô/g, 'o').replace(/ê|è|ai|ei/g, 'è').replace(/mm/g, 'm').replace(/nn/g, 'n').replace(/rr/g, 'r').replace(/tt/g, 't');
  const r = /[aeiouyéèêîôûàâœ]+[^aeiouyéèêîôûàâœ]*$/.exec(m)?.[0] || m;
  return r.slice(-4);
}
/** Le schéma des rimes d'une strophe : ['A','B',…]. */
export function rimes(vers) { const vus = []; return vers.map((v) => { const s = sonFinal(v); let i = vus.findIndex((x) => x === s); if (i < 0) i = vus.push(s) - 1; return String.fromCharCode(65 + (i % 26)); }); }
export function nomRimes(l) { if (l.length !== 4) return ''; const k = l.join(''); return /^(.)\1(.)\2$/.test(k) ? 'suivies' : /^(.)(.)\1\2$/.test(k) ? 'croisées' : /^(.)(.)\2\1$/.test(k) ? 'embrassées' : ''; }

const CHAMPS = {
  'la mort': 'mort morte morts mourir meurt mourut tombe tombeau cercueil sang deuil cadavre cimetiere funebre agonie linceul fantome spectre blessure blesse blesses poignard tuer tue',
  'l’amour': 'amour amours amant amante aimer aime aimait aimee coeur baiser baisers desir passion tendre tendresse flamme caresse charme epouse seduire',
  'la nature': 'arbre arbres fleur fleurs foret bois riviere mer ocean ciel soleil lune etoile etoiles vent herbe feuille feuilles champ champs montagne oiseau oiseaux rose roses jardin eau vague vagues prairie verdure nature',
  'la lumière': 'lumiere lumieres soleil briller brille eclat eclats clair claire clarte rayon rayons flamme feu or dore etincelle aube aurore luit lueur blanc blanche',
  'l’obscurité': 'nuit nuits ombre ombres noir noire noirs tenebres sombre sombres obscur obscure obscurite brouillard brume crepuscule',
  'la tristesse': 'triste tristesse larme larmes pleurer pleure pleurs chagrin douleur douleurs melancolie souffrance souffrir malheur malheureux ennui desespoir sanglot sanglots regret spleen',
  'la joie': 'joie joies joyeux bonheur heureux heureuse rire rit sourire sourit fete gai gaiete plaisir plaisirs allegresse chanter chante',
  'la peur': 'peur peurs effroi terreur trembler tremble horreur horrible epouvante angoisse crainte frisson effrayant monstre',
  'la guerre': 'guerre guerres soldat soldats bataille combat arme armes canon fusil ennemi victoire epee balle tranchee general roi drapeau obus',
  'le temps': 'temps heure heures jour jours an annee annees siecle siecles passe avenir hier demain toujours jamais instant souvenir souvenirs memoire fuit',
  'l’eau': 'eau eaux mer ocean riviere fleuve vague vagues onde ondes flot flots pluie source lac port rive navire bateau',
  'les sens': 'voir voit regard regarde yeux oeil entendre entend bruit son sons parfum parfums odeur sentir toucher douce doux gout silence voix',
};
const VIDES = new Set('le la les un une des de du d l au aux et ou mais donc or ni car que qui quoi dont où ou ce cet cette ces mon ma mes ton ta tes son sa ses notre nos votre vos leur leurs je tu il elle on nous vous ils elles me te se lui y en ne pas plus est sont était etait a ai as ont avait par pour dans sur sous avec sans comme si tout tous toute toutes très tres bien être etre avoir fait dit c s j n m t qu jusqu aussi quand puis encore'.split(' ').map(sansAccent));
export function analyser(texte) {
  const propre = texte.replace(/\r/g, '').trim();
  const mots = propre.match(/[\p{L}]+(?:-[\p{L}]+)*/gu) || [];
  const phrases = propre.replace(/\n+/g, ' ').match(/[^.!?…]+[.!?…]*/g)?.map((x) => x.trim()).filter((x) => /\p{L}/u.test(x)) || [];
  const lignes = propre.split('\n').map((x) => x.trim());
  const pleines = lignes.filter(Boolean);
  const vers = pleines.length >= 3 && pleines.reduce((s, l) => s + l.length, 0) / pleines.length < 75;
  const cpt = new Map();
  for (const m of mots) { const k = sansAccent(m); if (k.length > 2 && !VIDES.has(k)) cpt.set(k, [...(cpt.get(k) || []), m]); }
  const frequents = [...cpt.values()].filter((l) => l.length > 1).sort((a, b) => b.length - a.length).slice(0, 12).map((l) => [l[0].toLowerCase(), l.length]);
  const champs = Object.entries(CHAMPS).map(([n, l]) => { const s = new Set(l.split(' ')); return [n, [...new Set(mots.filter((m) => s.has(sansAccent(m))).map((m) => m.toLowerCase()))]]; }).filter(([, l]) => l.length >= 2).sort((a, b) => b[1].length - a[1].length);
  // anaphores : le même début sur plusieurs lignes ou phrases
  const debuts = new Map();
  for (const u of vers ? pleines : phrases) { const k = (u.toLowerCase().match(/[\p{L}’']+/gu) || []).slice(0, 2).join(' '); if (k.includes(' ')) debuts.set(k, (debuts.get(k) || 0) + 1); }
  const anaphores = [...debuts].filter(([, n]) => n > 1).map(([t, n]) => [t, n]);
  // allitérations et assonances, ligne par ligne
  const sons = [];
  for (const u of vers ? pleines : phrases) { const t = sansAccent(u).replace(/[^a-z ]/g, ''); for (const [c, nom] of [['s', 's'], ['r', 'r'], ['l', 'l'], ['m', 'm'], ['f', 'f'], ['v', 'v'], ['p', 'p'], ['t', 't'], ['ch', 'ch'], ['b', 'b']]) { const n = (c === 's' ? t.replace(/s\b/g, '').match(/ss?|c[ei]/g) : t.match(c === 't' ? /t(?!\b)/g : new RegExp(`${c}+`, 'g')))?.length || 0; const l = t.split(' ').length; if (n >= 5 && n / l > 0.62) sons.push([nom, u]); } }
  const compar = phrases.concat(vers ? pleines : []).filter((p) => /\b(comme|tel que|telle que|semblable à|pareil à|ainsi que)\b/i.test(p));
  const pr = (re) => mots.filter((m) => re.test(m)).length;
  const strophes = []; if (vers) { let s = []; for (const l of [...lignes, '']) if (l) s.push(l); else if (s.length) { strophes.push(s); s = []; } }
  return { mots: mots.length, phrases, vers, strophes, frequents, champs, anaphores, sons: sons.slice(0, 6), comparaisons: [...new Set(compar)].slice(0, 4), uniques: new Set(mots.map(sansAccent)).size, moyenne: phrases.length ? mots.length / phrases.length : 0, je: pr(/^(je|j|me|moi|mon|ma|mes)$/i), tu: pr(/^(tu|te|toi|ton|ta|tes|vous|votre|vos)$/i), il: pr(/^(il|elle|ils|elles|lui|leur|leurs)$/i), exclam: (propre.match(/!/g) || []).length, interro: (propre.match(/\?/g) || []).length };
}
