// Calculatrice : un vrai analyseur d'expressions (jamais d'eval).
// Gère : + - * / ^ ! % parenthèses, fonctions, multiplication implicite (2x, 3sin(x), 2(3+1)), puissances en exposant, virgule décimale.
const FONCTIONS = {
  sin: 1, cos: 1, tan: 1, asin: 1, acos: 1, atan: 1, arcsin: 'asin', arccos: 'acos', arctan: 'atan', sinh: 1, cosh: 1, tanh: 1,
  ln: 1, log: 1, exp: 1, sqrt: 1, racine: 'sqrt', cbrt: 1, abs: 1, floor: 1, ceil: 1, round: 1,
};
const NOMS = [...Object.keys(FONCTIONS), 'pi', 'ans', 'rad', 'deg'].sort((a, b) => b.length - a.length);
const EXPOSANTS = { '⁰': 0, '¹': 1, '²': 2, '³': 3, '⁴': 4, '⁵': 5, '⁶': 6, '⁷': 7, '⁸': 8, '⁹': 9, '⁻': '-' };
const err = (m) => { throw new Error(m); };

function lexer(src, vars) {
  const s = src.replace(/×|·/g, '*').replace(/÷|:/g, '/').replace(/[−–]/g, '-').replace(/π/g, 'pi').replace(/√/g, 'sqrt').replace(/\*\*/g, '^').replace(/(\d),(\d)/g, '$1.$2');
  const out = [];
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (/\s/.test(c)) { i++; continue; }
    let m;
    if ((m = /^(\d+\.?\d*|\.\d+)(e[+-]?\d+)?/i.exec(s.slice(i)))) {
      // « 2e » suivi d'autre chose que des chiffres : c'est le nombre e, pas une notation scientifique
      out.push({ t: 'n', v: Number(m[0]) });
      i += m[0].length;
    } else if (c in EXPOSANTS) {
      let e = '';
      while (s[i] in EXPOSANTS) e += EXPOSANTS[s[i++]];
      out.push({ t: 'o', v: '^' }, { t: 'n', v: Number(e) });
    } else if ('+-*/^!%()|'.includes(c)) { out.push({ t: 'o', v: c }); i++; } else if ((m = /^[a-zA-Z]+/.exec(s.slice(i)))) {
      let mot = m[0];
      i += mot.length;
      while (mot) {
        const bas = mot.toLowerCase();
        const nom = NOMS.find((n) => bas.startsWith(n));
        if (nom) { out.push(nom in FONCTIONS ? { t: 'f', v: FONCTIONS[nom] === 1 ? nom : FONCTIONS[nom] } : { t: 'v', v: nom }); mot = mot.slice(nom.length); } else if (bas[0] === 'e' || vars.includes(bas[0])) { out.push({ t: 'v', v: bas[0] }); mot = mot.slice(1); } else err(`« ${mot} » est inconnu`);
      }
    } else err(`Caractère inattendu : ${c}`);
  }
  return out;
}

const GAMMA = [676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
function gamma(z) {
  if (z < 0.5) return Math.PI / (Math.sin(Math.PI * z) * gamma(1 - z));
  z -= 1;
  let x = 0.99999999999980993;
  GAMMA.forEach((g, i) => { x += g / (z + i + 1); });
  const t = z + GAMMA.length - 0.5;
  return Math.sqrt(2 * Math.PI) * t ** (z + 0.5) * Math.exp(-t) * x;
}
function factorielle(n) {
  if (n < 0 && Number.isInteger(n)) err('Pas de factorielle d’un entier négatif');
  if (!Number.isInteger(n)) return gamma(n + 1);
  if (n > 170) return Infinity;
  let r = 1;
  for (let i = 2; i <= n; i++) r *= i;
  return r;
}
// sin(180°) doit valoir 0, pas 1,2e-16
const net = (v) => (Math.abs(v) < 1e-15 ? 0 : v);

/** Compile une expression en fonction (vars) => nombre. */
export function compiler(src, { degres = false, variables = [] } = {}) {
  const toks = lexer(src, variables);
  if (!toks.length) err('Expression vide');
  let i = 0;
  const vu = (v) => toks[i]?.t === 'o' && toks[i].v === v;
  const rad = (x) => (degres ? (x * Math.PI) / 180 : x);
  const deg = (x) => (degres ? (x * 180) / Math.PI : x);
  const tan = (x) => { if (degres) { const r = ((x % 180) + 180) % 180; if (r === 90) return NaN; if (r === 0) return 0; } return Math.tan(rad(x)); };
  const F = {
    sin: (x) => net(Math.sin(rad(x))), cos: (x) => net(Math.cos(rad(x))), tan: (x) => net(tan(x)), asin: (x) => deg(Math.asin(x)), acos: (x) => deg(Math.acos(x)), atan: (x) => deg(Math.atan(x)), sinh: Math.sinh, cosh: Math.cosh, tanh: Math.tanh,
    ln: Math.log, log: Math.log10, exp: Math.exp, sqrt: Math.sqrt, cbrt: Math.cbrt, abs: Math.abs, floor: Math.floor, ceil: Math.ceil, round: Math.round,
  };
  let dansBarres = 0;
  function somme() {
    let g = produit();
    for (;;) {
      if (vu('+')) { i++; const a = g; const b = produit(); g = (v) => a(v) + b(v); } else if (vu('-')) { i++; const a = g; const b = produit(); g = (v) => a(v) - b(v); } else return g;
    }
  }
  const debutFacteur = () => { const t = toks[i]; return t && (t.t !== 'o' || t.v === '(' || (t.v === '|' && !dansBarres)); };
  function produit() {
    let g = unaire();
    for (;;) {
      if (vu('*')) { i++; const a = g; const b = unaire(); g = (v) => a(v) * b(v); } else if (vu('/')) { i++; const a = g; const b = unaire(); g = (v) => a(v) / b(v); } else if (debutFacteur()) { const a = g; const b = puissance(); g = (v) => a(v) * b(v); } else return g;
    }
  }
  function unaire() {
    if (vu('-')) { i++; const a = unaire(); return (v) => -a(v); }
    if (vu('+')) { i++; return unaire(); }
    return puissance();
  }
  function puissance() {
    const b = postfixe();
    if (vu('^')) { i++; const e = unaire(); return (v) => { const x = b(v); const y = e(v); if (x < 0 && !Number.isInteger(y)) { const inv = 1 / y; if (Math.abs(inv - Math.round(inv)) < 1e-12 && Math.round(inv) % 2) return -((-x) ** y); } return x ** y; }; }
    return b;
  }
  function postfixe() {
    let a = atome();
    for (;;) {
      if (vu('!')) { i++; const x = a; a = (v) => factorielle(x(v)); } else if (vu('%')) { i++; const x = a; a = (v) => x(v) / 100; } else return a;
    }
  }
  function atome() {
    const t = toks[i++];
    if (!t) err('Il manque quelque chose à la fin');
    if (t.t === 'n') return () => t.v;
    if (t.t === 'v') {
      if (t.v === 'pi') return () => Math.PI;
      if (t.v === 'e' && !variables.includes('e')) return () => Math.E;
      return (v) => v?.[t.v] ?? (t.v === 'ans' ? 0 : err(`« ${t.v} » est inconnu`));
    }
    if (t.t === 'f') {
      const f = F[t.v];
      let exp = null;
      if (vu('^')) { i++; exp = unaireSimple(); } // sin²(x)
      if (!debutFacteur() && !vu('-')) err(`Il manque une valeur après ${t.v}`);
      const a = vu('(') ? postfixe() : unaireArg();
      return exp ? (v) => f(a(v)) ** exp(v) : (v) => f(a(v));
    }
    if (t.v === '(') { const prev = dansBarres; dansBarres = 0; const a = somme(); dansBarres = prev; if (!vu(')')) { if (i < toks.length) err('Parenthèse mal placée'); } else i++; return a; }
    if (t.v === '|') { dansBarres++; const a = somme(); dansBarres--; if (!vu('|')) err('Il manque une barre de valeur absolue'); i++; return (v) => Math.abs(a(v)); }
    return err(t.v === ')' ? 'Parenthèse fermante en trop' : `« ${t.v} » est mal placé`);
  }
  const unaireSimple = () => { if (vu('-')) { i++; const a = atome(); return (v) => -a(v); } return atome(); };
  // sin 2x → sin(2x) : l'argument sans parenthèses prend le produit implicite
  function unaireArg() {
    if (vu('-')) { i++; const a = unaireArg(); return (v) => -a(v); }
    let g = puissance();
    while (toks[i] && toks[i].t === 'v') { const a = g; const b = puissance(); g = (v) => a(v) * b(v); }
    return g;
  }
  const r = somme();
  if (i < toks.length) err(toks[i].v === ')' ? 'Parenthèse fermante en trop' : 'Expression mal écrite');
  return r;
}

export function calculer(src, { degres = false, ans = 0 } = {}) {
  const v = compiler(src, { degres })({ ans });
  if (Number.isNaN(v)) err('Résultat impossible');
  if (!Number.isFinite(v)) err(/\/|÷/.test(src) ? 'Division par zéro' : 'Nombre trop grand');
  return v;
}

/** Affichage français, 12 chiffres significatifs au plus. */
export function formater(v) {
  if (v === 0) return '0';
  const a = Math.abs(v);
  if (a >= 1e15 || a < 9.9999e-7) {
    const [m, e] = v.toExponential(9).split('e');
    const exp = String(Number(e)).replace(/./g, (c) => ({ '-': '⁻' }[c] || '⁰¹²³⁴⁵⁶⁷⁸⁹'[c]));
    return `${String(Number(m)).replace('.', ',')} × 10${exp}`;
  }
  return Number(v.toPrecision(12)).toLocaleString('fr-FR', { maximumFractionDigits: 14, maximumSignificantDigits: undefined }).replace(/[  ]/g, ' ').replace('-', '−');
}
