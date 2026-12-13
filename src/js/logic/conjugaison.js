// Conjugueur : décode le lexique compact et construit tous les temps, simples et composés.

export const PERSONNES = ['je', 'tu', 'il/elle/on', 'nous', 'vous', 'ils/elles'];
const SLICES = { present: 0, imparfait: 6, passeSimple: 12, futur: 18, conditionnel: 24, subjonctif: 30, subjImparfait: 36, imperatif: 42, gerondif: 48, participe: 49 };

// Verbes qui se conjuguent avec « être » aux temps composés.
const ETRE = new Set(('aller venir devenir revenir parvenir intervenir advenir survenir provenir redevenir arriver partir repartir rester tomber retomber naître renaître mourir décéder entrer rentrer ' +
  'sortir ressortir monter remonter descendre redescendre retourner passer').split(' '));
// Parmi eux, ceux qui prennent « avoir » dès qu'ils ont un COD (« j'ai monté les bagages »).
export const DOUBLE = new Set('sortir ressortir monter remonter descendre redescendre retourner passer rentrer entrer retomber'.split(' ').filter((v) => v !== 'retomber' && v !== 'entrer'));

// « h aspiré » : pas d'élision devant ces verbes (je hais, je hurle…).
const H_ASPIRE = /^(ha[iï]r|hach|haler|halet|handicap|hant|happ|harass|harcel|hasard|hâter|hauss|hél|hériss|heurt|hiérarchis|hiss|hoch|honn|hoqu|hous|huer|hululer|hurl|hach|hacher|hâl|hale|harponn|harnach|hisser|hocher|hurler|héler)/;

export const sansAccent = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/œ/g, 'oe').replace(/æ/g, 'ae');
const voyelle = (s) => /^[aeiouyéèêëàâîïôûùœæh]/i.test(s);
// Devant « y », seul le pronom adverbial s'élide ; aucun verbe français courant n'est concerné.
export const elide = (inf, form) => voyelle(form) && !/^y[aeiou]/i.test(form) && !(inf[0] === 'h' && H_ASPIRE.test(inf));

export function chargerLexique(raw) {
  const tpl = raw.t.map((t) => t.split(','));
  const index = new Map();
  const liste = [];
  for (const entry of raw.v.split(' ')) {
    const [inf, len, n] = entry.split(':');
    index.set(inf, { inf, stem: inf.slice(0, +len), tpl: tpl[+n] });
    liste.push(inf);
  }
  const plain = new Map();
  for (const v of liste) if (!plain.has(sansAccent(v)) || !index.has(sansAccent(v))) plain.set(sansAccent(v), plain.get(sansAccent(v)) ?? v);
  return { index, liste, plain };
}

const formes = (verbe, from, n) => verbe.tpl.slice(from, from + n).map((x) => (x === '-' ? null : verbe.stem + x));

export function groupe(inf, gerondif) {
  if (inf === 'aller') return '3e groupe';
  if (inf.endsWith('er')) return '1er groupe';
  if (/ir$|ïr$/.test(inf) && /[iï]ssant$/.test(gerondif || '')) return '2e groupe';
  return inf === 'être' || inf === 'avoir' ? 'auxiliaire' : '3e groupe';
}

/** Cherche un verbe, accents facultatifs, forme pronominale acceptée (« se lever », « s'asseoir »). */
export function trouver(lex, saisie) {
  let q = saisie.trim().toLowerCase().replace(/’/g, "'").replace(/\s+/g, ' ');
  let pronominal = false;
  const m = q.match(/^(se |s')(.+)$/);
  if (m) { pronominal = true; q = m[2]; }
  const inf = lex.index.has(q) ? q : lex.plain.get(sansAccent(q));
  return inf ? { inf, pronominal } : null;
}

export function suggestions(lex, saisie, max = 8) {
  const q = sansAccent(saisie.trim().replace(/^(se |s['’])/i, ''));
  if (!q) return [];
  const out = [];
  for (const v of lex.liste) { if (sansAccent(v).startsWith(q)) out.push(v); }
  return out.sort((a, b) => a.length - b.length || a.localeCompare(b, 'fr')).slice(0, max);
}

/** Toutes les conjugaisons d'un verbe : [{ mode, temps: [{ nom, lignes: [[sujet, forme]] }] }]. */
export function conjuguer(lex, inf, { pronominal = false, feminin = false, auxiliaire } = {}) {
  const verbe = lex.index.get(inf);
  if (!verbe) return null;
  const aux = pronominal || auxiliaire === 'être' || (!auxiliaire && ETRE.has(inf)) ? 'être' : 'avoir';
  const A = lex.index.get(aux);
  const get = (v, t, n = 6) => formes(v, SLICES[t], n);
  const [pms, pmp, pfs, pfp] = get(verbe, 'participe', 4);
  const gerondif = get(verbe, 'gerondif', 1)[0];
  // Accord du participe : avec « être », on accorde avec le sujet.
  const pp = (i) => (aux === 'avoir' ? pms : feminin ? (i > 2 ? pfp : pfs) : (i > 2 ? pmp : pms));

  const REFL = ['me', 'te', 'se', 'nous', 'vous', 'se'];
  const REFL_EL = ["m'", "t'", "s'", 'nous', 'vous', "s'"];
  const il = feminin ? 'elle' : 'il';
  const SUJETS = ['je', 'tu', il, 'nous', 'vous', `${il}s`];
  const sujet = (i, forme, vInf, que) => {
    const el = elide(vInf, forme);
    let s = SUJETS[i];
    let refl = '';
    if (pronominal) refl = el ? (REFL_EL[i].endsWith("'") ? REFL_EL[i] : `${REFL_EL[i]} `) : `${REFL[i]} `;
    else if (i === 0 && el) s = "j'";
    const base = s.endsWith("'") ? s : `${s} `;
    if (!que) return base + refl;
    return (/^[ie]/.test(s) ? `qu'${base}` : `que ${base}`) + refl;
  };
  const simple = (nom, t, que) => ({ nom, lignes: get(verbe, t).map((f, i) => (f ? [sujet(i, f, inf, que), f] : null)).filter(Boolean) });
  const compose = (nom, t, que) => ({
    nom,
    lignes: pms ? get(A, t).map((f, i) => (get(verbe, 'present')[i] || get(verbe, 'imparfait')[i] ? [sujet(i, f, aux, que), `${f} ${pp(i)}`] : null)).filter(Boolean) : [],
  });

  const impForms = get(verbe, 'imperatif');
  const impRefl = { 1: '-toi', 3: '-nous', 4: '-vous' };
  const imperatif = [1, 3, 4].filter((i) => impForms[i]).map((i) => ['', impForms[i] + (pronominal ? impRefl[i] : '')]);
  const impAux = get(A, 'imperatif');
  const imperatifPasse = pms && imperatif.length && !pronominal ? [1, 3, 4].map((i) => ['', `${impAux[i]} ${pp(i)}`]) : [];
  const sePron = (f) => (pronominal ? (elide(inf, f) ? "s'" : 'se ') : '');
  const auxInf = pronominal ? "s'être" : aux;
  const partFin = aux === 'être' && feminin ? pfs : pms;

  const modes = [
    { mode: 'Indicatif', temps: [simple('Présent', 'present'), compose('Passé composé', 'present'), simple('Imparfait', 'imparfait'), compose('Plus-que-parfait', 'imparfait'), simple('Passé simple', 'passeSimple'), compose('Passé antérieur', 'passeSimple'), simple('Futur simple', 'futur'), compose('Futur antérieur', 'futur')] },
    { mode: 'Conditionnel', temps: [simple('Présent', 'conditionnel'), compose('Passé', 'conditionnel')] },
    { mode: 'Subjonctif', temps: [simple('Présent', 'subjonctif', true), compose('Passé', 'subjonctif', true), simple('Imparfait', 'subjImparfait', true), compose('Plus-que-parfait', 'subjImparfait', true)] },
    { mode: 'Impératif', temps: [{ nom: 'Présent', lignes: imperatif }, { nom: 'Passé', lignes: imperatifPasse }] },
    { mode: 'Infinitif et participe', temps: [
      { nom: 'Infinitif', lignes: [['', sePron(inf) + inf], ...(pms ? [['', `${auxInf} ${partFin}`]] : [])] },
      { nom: 'Participe', lignes: [...(gerondif ? [['présent : ', sePron(gerondif) + gerondif]] : []), ...(pms ? [['passé : ', pms]] : [])] },
      { nom: 'Gérondif', lignes: gerondif ? [['en ', sePron(gerondif) + gerondif]] : [] },
    ] },
  ];
  for (const m of modes) m.temps = m.temps.filter((t) => t.lignes.length);
  return { inf, pronominal, auxiliaire: aux, double: DOUBLE.has(inf) && !pronominal, groupe: groupe(inf, gerondif), modes: modes.filter((m) => m.temps.length), titre: sePron(inf) + inf };
}

/** Ensemble de toutes les formes conjuguées (pour repérer les verbes dans un texte). */
export function indexFormes(lex) {
  const map = new Map();
  for (const v of lex.index.values()) {
    for (const t of v.tpl) if (t !== '-') { const f = v.stem + t; if (!map.has(f)) map.set(f, v.inf); }
    map.set(v.inf, v.inf);
  }
  return map;
}
