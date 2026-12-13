// Logiques pures des outils : révision espacée, moyenne, analyse de texte, unités.

// ═══ Fiches : boîtes de Leitner ═══
export const DELAIS = [0, 1, 3, 7, 16, 35]; // jours avant de revoir une carte, selon sa boîte
const JOUR = 86400e3;
export const jourDe = (t = Date.now()) => { const d = new Date(t); return Math.floor((t - d.getTimezoneOffset() * 60e3) / JOUR); };
/** Une carte sue monte d'une boîte ; une carte ratée repart de zéro (à revoir aujourd'hui). */
export function noter(carte, su, jour = jourDe()) {
  const boite = su ? Math.min((carte.boite || 0) + 1, DELAIS.length - 1) : 0;
  return { ...carte, boite, due: jour + DELAIS[boite] };
}
export const aRevoir = (cartes, jour = jourDe()) => cartes.filter((c) => (c.due || 0) <= jour);
export function melanger(a, rnd = Math.random) { const r = [...a]; for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; }
/** « question ; réponse » (ou tabulation, =, ::) par ligne → cartes. */
export function importer(texte) {
  return texte.split(/\r?\n/).map((l) => /^\s*(.+?)\s*(?:\t|::|;| = )\s*(.+?)\s*$/.exec(l)).filter(Boolean).map((m) => ({ q: m[1], r: m[2] }));
}

// ═══ Moyenne ═══
export const lireNombre = (s) => { const n = Number(String(s ?? '').trim().replace(',', '.').replace(/\s/g, '')); return String(s ?? '').trim() === '' || !Number.isFinite(n) ? null : n; };
/** Note ramenée sur 20. */
export const sur20 = (n) => (n.note / n.bareme) * 20;
const valide = (n) => Number.isFinite(n?.note) && n.bareme > 0 && n.coef > 0;
/** Moyenne pondérée, ou null s'il n'y a rien. */
export function moyenne(notes) {
  const l = notes.filter(valide);
  const c = l.reduce((a, n) => a + n.coef, 0);
  return c ? l.reduce((a, n) => a + sur20(n) * n.coef, 0) / c : null;
}
export function generale(matieres) {
  const l = matieres.map((m) => ({ moy: moyenne(m.notes), coef: m.coef })).filter((m) => m.moy !== null && m.coef > 0);
  const c = l.reduce((a, m) => a + m.coef, 0);
  return c ? l.reduce((a, m) => a + m.moy * m.coef, 0) / c : null;
}
/** Note (sur 20) à obtenir au prochain devoir pour atteindre l'objectif. */
export function noteNecessaire(notes, objectif, coef) {
  const l = notes.filter(valide);
  const c = l.reduce((a, n) => a + n.coef, 0);
  return (objectif * (c + coef) - l.reduce((a, n) => a + sur20(n) * n.coef, 0)) / coef;
}

// ═══ Analyse de texte ═══
const VIDES = new Set(('le la les un une des de du d l au aux ce cet cette ces c s se sa son ses mon ma mes ton ta tes notre nos votre vos leur leurs je j tu il elle on nous vous ils elles me m te t lui y en et ou où mais donc or ni car que qu qui quoi dont si ne n pas plus moins très trop aussi ainsi alors comme quand lorsque puis avec sans sous sur dans par pour vers chez entre être est sont suis es sommes êtes était étaient été sera seront serait soit avoir a ai as avons avez ont avait avaient eu aura auront fait faire tout tous toute toutes même autre autres cela ça ceci celui celle ceux celles là bien peut peuvent à').split(' '));
const MOT = /[\p{L}\p{N}]+(?:-[\p{L}\p{N}]+)*/gu;
export const mots = (t) => t.replace(/\b([dlcjmnst]|qu|jusqu|lorsqu|puisqu|quoiqu)['’]/gi, '$1 ').match(MOT) || [];
/** Découpe en phrases, sans couper « M. Dupont », « 3.14 » ni « etc. ». */
export function phrases(t) {
  const p = t.replace(/\b(M|Mr|Mme|Mlle|Dr|St|av|apr|J|C|cf|ex|art|p|vol|chap|env)\.(?=\s?\S)/g, '$1\u0000').replace(/(\d)\.(?=\d)/g, '$1\u0000').split(/(?<=[.!?…]+["»”)]*)\s+(?=[\p{Lu}«"“(—–\d-])|\n+/u);
  return p.map((x) => x.replaceAll('\u0000', '.').trim()).filter((x) => /\p{L}/u.test(x));
}
export function syllabes(mot) {
  const m = mot.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, (a) => (a === '́' || a === '̀' || a === '̂' || a === '̈' ? a : '')).normalize('NFC');
  const g = m.replace(/(?<=[a-zàâäéèêëîïôöùûü]{2,})(e|es|ent)$/u, (x, _, o, s) => (x === 'ent' && !/[^aeiouy]$/.test(s.slice(0, o)) ? x : /[éèêë]/.test(x) ? x : '')).replace(/qu/g, 'q').replace(/gu(?=[eéèêiî])/g, 'g').match(/[aeiouyàâäéèêëîïôöùûüœæ]+/g) || [];
  // é et ï ouvrent une nouvelle syllabe : thé-â-tre, na-ïf
  const extra = (m.match(/[éï](?=[aâoôuiî])|(?<=[aeou])ï|(?<=[aeiou])é/g) || []).length;
  return Math.max(1, g.length + extra);
}
/** Facilité de lecture (Kandel et Moles) : 100 = très facile, 0 = très difficile. */
export function lisibilite(t) {
  const m = mots(t);
  const p = phrases(t);
  if (m.length < 20 || !p.length) return null;
  const s = m.reduce((a, x) => a + syllabes(x), 0);
  return Math.max(0, Math.min(100, Math.round(207 - 1.015 * (m.length / p.length) - 73.6 * (s / m.length))));
}
export function frequences(t, max = 12) {
  const n = new Map();
  for (const x of mots(t)) { const m = x.toLowerCase(); if (m.length > 2 && !VIDES.has(m) && !/^\d+$/.test(m)) n.set(m, (n.get(m) || 0) + 1); }
  return [...n].filter(([, c]) => c > 1).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'fr')).slice(0, max);
}
/** Mots identiques à quelques mots d'écart. */
export function repetitions(t, ecart = 25) {
  const vu = new Map();
  const r = new Map();
  mots(t).forEach((x, i) => {
    const m = x.toLowerCase();
    if (m.length < 4 || VIDES.has(m) || /^\d/.test(m)) return;
    if (vu.has(m) && i - vu.get(m) <= ecart) r.set(m, (r.get(m) || 1) + 1);
    vu.set(m, i);
  });
  return [...r].sort((a, b) => b[1] - a[1]);
}
// Pièges sûrs : chaque règle ne se déclenche que dans des cas sans ambiguïté.
const PIEGES = [
  [/(?<!(?:demand|sai|sav|ignor|vérifi|cherch)\p{L}*(?:\s+[\p{L}’']+){0,3}\s+)\bsi (?:j’|j'|tu |il |elle |on |nous |vous |ils |elles |je )(?:aur|ser|pourr|voudr|devr|fer|ir|saur|faudr|viendr|verr|prendr|mettr|\p{L}{2,}er)(?:ais|ait|ions|iez|aient)(?!\p{L})/giu, '« Si » n’aime pas les « -rais » : « si j’avais », et non « si j’aurais ».'],
  [/\bmalgré qu(?:e\b|['’])/giu, '« Malgré que » est à éviter : écris « bien que » + subjonctif.'],
  [/\bau jour d['’]aujourd['’]hui\b/giu, 'Pléonasme : « aujourd’hui » suffit.'],
  [/\b(?:monter en haut|descendre en bas|sortir dehors|prévoir à l['’]avance|voire même|puis ensuite|s['’]avérer vrai|reculer en arrière)\b/giu, 'Pléonasme : un seul des deux mots suffit.'],
  [/\b(?:comme même)\b/giu, 'On écrit « quand même ».'],
  [/\b(?:sa (?:va|m['’]|s['’]est|se peut|fait|sera|serait|a été|veut dire))\b/giu, '« Sa » montre la possession. Ici, c’est « ça ».'],
  [/\b(?:sa|ses) est\b/giu, 'Ici, c’est « c’est » ou « ça ».'],
  [/\bil (?:falloir|faux) (?:que|\p{L}+er)\b/giu, 'On écrit « il faut ».'],
  [/\b(?:je|tu) (?:peut|veut)\b/giu, 'Avec « je » et « tu » : « peux », « veux ».'],
  [/\b(?:il|elle|on) (?:peux|veux)\b/giu, 'Avec « il », « elle », « on » : « peut », « veut ».'],
  [/\b(?:j['’]ai|tu as|il a|elle a|on a|nous avons|vous avez|ils ont|elles ont) \p{L}{2,}er(?!\p{L})/giu, 'Après « avoir », on met le participe passé : « j’ai mangé », pas « j’ai manger ».', (m, inf) => !/ (?:hier|cher|fier|premier|dernier|léger)$/i.test(m) && (!inf || inf.has(m.split(' ').pop().toLowerCase()))],
  [/\b(?:pour|sans|va|vais|vas|vont|allons|allez|faut|veux|veut|peux|peut|dois|doit) (?:mangé|parlé|travaillé|regardé|donné|trouvé|pensé|montré|expliqué|utilisé|cherché|commencé|essayé|aidé|étudié|analysé|arrivé|passé que|jugé)\b(?! (?:par|de|du|des|à)\b)/giu, 'Après une préposition ou un verbe conjugué, c’est l’infinitif : « pour parler ».'],
  [/\b(?:parmis|malgrès|hormi|toujour|beaucoups?(?<=s)|plusieur|apparament|aparemment|language|connection|quatres|quelque fois que|biensur|biensûr|bien sur que|ya|enfaite|entrain de|parce-que|aujourd['’]hui l['’]homme au jour|mêmes si|dès fois|des fois que|davantages|certe|voir même)\b/giu, 'Orthographe à vérifier.'],
  [/\bles? (?:événement|évènement) qui (?:c['’]est|ces)\b/giu, 'On écrit « s’est ».'],
  [/\b(?:ils|elles) (?:a|est|fait|va|dit|peut|veut|doit|était|avait)\b/giu, 'Sujet au pluriel : le verbe doit l’être aussi.'],
  [/\bse (?:cours|texte|film|jour|moment|problème|roman|poème|chapitre|personnage)\b/giu, 'Devant un nom, on écrit « ce ».'],
  [/\bce (?:sont|fut|furent) (?:trompé|perdu|retrouvé)e?s?\b/giu, 'Avec un verbe pronominal : « se sont ».'],
  [/\b(?:la|une|cette) (?:chose|personne|idée|question|femme|fille) (?:est|était) (?:important|intéressant|évident|différent|grand|petit)\b/giu, 'Accord : le nom est féminin, l’adjectif aussi.'],
  [/ {2,}(?=\S)/gu, 'Plusieurs espaces d’affilée.'],
  [/\p{L}[,.](?=\p{L}{2,})(?!\p{L}*\.(?:fr|com|org|net)\b)/gu, 'Il manque une espace après la ponctuation.'],
  [/\s,(?=\s|\p{L})/gu, 'Pas d’espace avant une virgule.'],
  [/\b(\p{L}{2,}) \1\b/giu, 'Mot écrit deux fois.', (m) => !/^(nous|vous|faire|bon|très) /i.test(m)],
];
const FAMILIER = /\b(?:truc|trucs|machin|bouquin|boulot|bosser|mec|mecs|nana|gars|kiffer|ouf|genre que|grave bien|vachement|chelou|relou|du coup|un peu genre|fric|thune|foutre|galérer|marrant|bouffer|flic)\b/giu;
/** → [{ debut, fin, extrait, conseil }] */
/** infinitifs : ensemble des verbes connus, pour éviter les fausses alertes (facultatif). */
export function pieges(texte, infinitifs) {
  const out = [];
  const t = texte.replace(/(?:https?:\/\/|www\.)\S+|\S+@\S+/g, (u) => '_'.repeat(u.length));
  for (const [re, conseil, filtre] of PIEGES) for (const m of t.matchAll(re)) if (!filtre || filtre(m[0], infinitifs)) out.push({ debut: m.index, fin: m.index + m[0].length, extrait: m[0].trim() || 'espaces', conseil });
  for (const m of t.matchAll(FAMILIER)) out.push({ debut: m.index, fin: m.index + m[0].length, extrait: m[0], conseil: 'Registre familier : à éviter dans une copie.' });
  return out.sort((a, b) => a.debut - b.debut).filter((x, i, l) => !l.slice(0, i).some((y) => y.fin > x.debut && y !== x));
}
export function analyser(t, infinitifs) {
  const m = mots(t);
  const p = phrases(t);
  return { caracteres: t.length, sansEspaces: t.replace(/\s/g, '').length, mots: m.length, phrases: p.length, paragraphes: t.split(/\n+/).filter((x) => x.trim()).length, lecture: m.length / 220, moyenne: p.length ? m.length / p.length : 0, longues: p.filter((x) => mots(x).length > 30), richesse: m.length ? new Set(m.map((x) => x.toLowerCase())).size / m.length : 0, lisibilite: lisibilite(t), frequences: frequences(t), repetitions: repetitions(t), pieges: pieges(t, infinitifs) };
}

// ═══ Unités ═══  facteur vers l'unité de base
export const UNITES = {
  longueur: ['Longueur', [['mm', 'Millimètre', 1e-3], ['cm', 'Centimètre', 1e-2], ['dm', 'Décimètre', 0.1], ['m', 'Mètre', 1], ['km', 'Kilomètre', 1000], ['µm', 'Micromètre', 1e-6], ['nm', 'Nanomètre', 1e-9], ['in', 'Pouce', 0.0254], ['ft', 'Pied', 0.3048], ['yd', 'Yard', 0.9144], ['mi', 'Mile', 1609.344], ['NM', 'Mille marin', 1852], ['ua', 'Unité astronomique', 149597870700], ['al', 'Année-lumière', 9460730472580800]], 'm', 'km'],
  masse: ['Masse', [['mg', 'Milligramme', 1e-6], ['g', 'Gramme', 1e-3], ['kg', 'Kilogramme', 1], ['t', 'Tonne', 1000], ['µg', 'Microgramme', 1e-9], ['q', 'Quintal', 100], ['oz', 'Once', 0.028349523125], ['lb', 'Livre', 0.45359237]], 'kg', 'g'],
  temperature: ['Température', [['°C', 'Degré Celsius', null], ['°F', 'Degré Fahrenheit', null], ['K', 'Kelvin', null]], '°C', 'K'],
  volume: ['Volume', [['mL', 'Millilitre', 1e-3], ['cL', 'Centilitre', 1e-2], ['dL', 'Décilitre', 0.1], ['L', 'Litre', 1], ['hL', 'Hectolitre', 100], ['mm³', 'Millimètre cube', 1e-6], ['cm³', 'Centimètre cube', 1e-3], ['dm³', 'Décimètre cube', 1], ['m³', 'Mètre cube', 1000], ['gal', 'Gallon US', 3.785411784]], 'L', 'm³'],
  aire: ['Aire', [['mm²', 'Millimètre carré', 1e-6], ['cm²', 'Centimètre carré', 1e-4], ['dm²', 'Décimètre carré', 1e-2], ['m²', 'Mètre carré', 1], ['a', 'Are', 100], ['ha', 'Hectare', 10000], ['km²', 'Kilomètre carré', 1e6], ['ac', 'Acre', 4046.8564224]], 'm²', 'ha'],
  vitesse: ['Vitesse', [['m/s', 'Mètre par seconde', 1], ['km/h', 'Kilomètre par heure', 1 / 3.6], ['km/s', 'Kilomètre par seconde', 1000], ['mph', 'Mile par heure', 0.44704], ['kn', 'Nœud', 1852 / 3600], ['c', 'Vitesse de la lumière', 299792458]], 'km/h', 'm/s'],
  temps: ['Temps', [['ms', 'Milliseconde', 1e-3], ['s', 'Seconde', 1], ['min', 'Minute', 60], ['h', 'Heure', 3600], ['j', 'Jour', 86400], ['sem', 'Semaine', 604800], ['an', 'Année (365,25 j)', 31557600]], 'h', 'min'],
  energie: ['Énergie', [['J', 'Joule', 1], ['kJ', 'Kilojoule', 1000], ['MJ', 'Mégajoule', 1e6], ['cal', 'Calorie', 4.184], ['kcal', 'Kilocalorie', 4184], ['Wh', 'Wattheure', 3600], ['kWh', 'Kilowattheure', 3.6e6], ['eV', 'Électronvolt', 1.602176634e-19], ['tep', 'Tonne équivalent pétrole', 4.1868e10]], 'kWh', 'J'],
  pression: ['Pression', [['Pa', 'Pascal', 1], ['hPa', 'Hectopascal', 100], ['kPa', 'Kilopascal', 1000], ['bar', 'Bar', 1e5], ['atm', 'Atmosphère', 101325], ['mmHg', 'Millimètre de mercure', 133.322387415], ['psi', 'Livre par pouce carré', 6894.757293168]], 'bar', 'Pa'],
  donnees: ['Données', [['bit', 'Bit', 0.125], ['o', 'Octet', 1], ['ko', 'Kilooctet', 1e3], ['Mo', 'Mégaoctet', 1e6], ['Go', 'Gigaoctet', 1e9], ['To', 'Téraoctet', 1e12], ['Kio', 'Kibioctet', 1024], ['Mio', 'Mébioctet', 1048576], ['Gio', 'Gibioctet', 1073741824]], 'Go', 'Mo'],
  angle: ['Angle', [['°', 'Degré', Math.PI / 180], ['rad', 'Radian', 1], ['tr', 'Tour', 2 * Math.PI], ['gon', 'Grade', Math.PI / 200], ['′', 'Minute d’arc', Math.PI / 10800]], '°', 'rad'],
};
export function convertir(v, cat, de, vers) {
  if (cat === 'temperature') {
    const c = { '°C': v, '°F': ((v - 32) * 5) / 9, K: v - 273.15 }[de];
    if (c < -273.15 - 1e-9) throw new Error('C’est en dessous du zéro absolu (−273,15 °C).');
    return { '°C': c, '°F': (c * 9) / 5 + 32, K: c + 273.15 }[vers];
  }
  const f = (u) => UNITES[cat][1].find((x) => x[0] === u)[2];
  return (v * f(de)) / f(vers);
}
