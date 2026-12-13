// Transforme le texte d'un cours en fiches et en questions, sans intelligence artificielle : on repère les tournures des cours.
const net = (s) => s.replace(/\*\*|==|~~|`/g, '').replace(/\s+/g, ' ').trim();
const BANAL = /^(exemples?|ex|remarques?|rq|attention|exercices?|chapitre|partie|titre|objectifs?|problématique|note|nb|source|document|doc|page|rappel|méthode|conclusion|introduction|plan|sommaire|démonstration|preuve|propriété|théorème|définition|définitions|vocabulaire|réponse|question|corrigé|http|https)\b[\s\d.]*$/i;
const maj = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const mots = (s) => s.split(/\s+/).filter(Boolean).length;

/** Remet d'aplomb un texte venu d'une photo ou d'un PDF : coupures de mots, lignes cassées. */
export function nettoyer(texte) {
  const L = texte.replace(/\r\n?/g, '\n').replace(/[ \t ]+/g, ' ').replace(/(\p{L})-\n(\p{Ll})/gu, '$1$2').split('\n').map((l) => l.trim());
  const out = [];
  for (const l of L) {
    const prec = out.at(-1);
    const suite = prec && l && /^[\p{Ll}(]/u.test(l) && !/[.!?:;]$/.test(prec) && !/^([-*•#|]|\d+[.)])/.test(l);
    if (suite) out[out.length - 1] = `${prec} ${l}`; else out.push(l);
  }
  return out.join('\n').replace(/\n{3,}/g, '\n\n').trim();
}
const phrases = (l) => l.split(/(?<=[.!?])\s+(?=[\p{Lu}«])/u);

/** Texte → cartes { q, r, genre }. */
export function fiches(texte, max = 60) {
  const out = [];
  const vus = new Set();
  const ajout = (q, r, genre) => {
    q = maj(net(q)).replace(/\s*[:;]$/, '');
    r = maj(net(r));
    const cle = q.toLowerCase();
    if (q.length < 2 || r.length < 2 || q.length > 220 || r.length > 500 || cle === r.toLowerCase() || vus.has(cle) || out.length >= max) return false;
    vus.add(cle);
    out.push({ q, r, genre });
    return true;
  };
  const L = nettoyer(texte).split('\n');
  for (let i = 0; i < L.length; i++) {
    const brut = L[i];
    if (!brut || /^[|\s:-]+$/.test(brut) || /^```/.test(brut)) continue;
    // tableau à deux colonnes ou plus : première colonne → les autres
    if (/^\|.*\|$/.test(brut)) {
      const c = brut.slice(1, -1).split('|').map((x) => x.trim());
      const entete = /^[|\s:-]+$/.test(L[i + 1] || '');
      if (!entete && c.length >= 2 && c[0] && c[1]) ajout(c[0], c.slice(1).filter(Boolean).join(', '), 'tableau');
      continue;
    }
    const l = brut.replace(/^#{1,4}\s*/, '').replace(/^([-*•]|\d{1,2}[.)])\s+/, '');
    // un titre ou une phrase finie par « : », suivi d'une liste
    const liste = [];
    for (let j = i + 1; j < L.length && /^([-*•]|\d{1,2}[.)])\s+/.test(L[j]); j++) liste.push(net(L[j].replace(/^([-*•]|\d{1,2}[.)])\s+/, '')));
    if (liste.length >= 2 && liste.length <= 8 && /:\s*$/.test(l) && mots(l) >= 2) { ajout(l, liste.join(', ').slice(0, 480), 'liste'); continue; }
    // question écrite telle quelle
    let m = /^(.{6,180}\?)\s+(\S.{1,400})$/.exec(l);
    if (m) { ajout(m[1], m[2], 'question'); continue; }
    // « terme : définition », « 1789 : … »
    m = /^(.{2,70}?)\s*(?::|=>|→|⇒|\s[–—-]\s)\s*(\S.{2,480})$/.exec(l);
    if (m && mots(m[1]) <= 9 && !BANAL.test(net(m[1])) && !/https?$/.test(m[1]) && !/[.!?]/.test(m[1].slice(0, -1))) { ajout(/^\d{3,4}$/.test(net(m[1])) ? `Que se passe-t-il en ${net(m[1])} ?` : m[1], m[2], 'definition'); continue; }
    for (const p of phrases(l)) {
      const s = net(p);
      if ((m = /^On (?:appelle|nomme) (.{2,60}?)[,\s]+((?:le|la|les|l[’']|un|une|des|tout|toute|ce|ceux|celui|celle|ensemble)\b.{8,})$/iu.exec(s))) { ajout(`Qu’est-ce que ${m[1]} ?`, m[2], 'definition'); continue; }
      if ((m = /^((?:L[’']|Le |La |Les |Un |Une )[\p{L}\p{N}’' -]{2,60}?) (est|sont|désigne|désignent|correspond à|correspondent à|consiste à|consiste en|se définit comme|signifie|permet de|permettent de) (.{12,400})$/u.exec(s)) && mots(m[1]) <= 8 && !/^(le|la|les|un|une|l[’']) ?(premier|deuxième|second|dernier|autre|même|résultat|plus)/i.test(m[1])) {
        const sujet = m[1].charAt(0).toLowerCase() + m[1].slice(1);
        const v = m[2];
        const q = /^permet/.test(v) ? `Que ${v} ${sujet} ?`.replace(' de ', ' ').replace(/^Que (permet|permettent) /, (x) => x) : /^est$|^sont$/.test(v) ? `Qu’est-ce que ${sujet} ?` : `Que ${v.replace(/ (à|en|comme)$/, '').replace(/^se définit$/, 'désigne').replace(/^consiste$/, 'désigne').replace(/^correspond(ent)?$/, 'désigne')} ${sujet} ?`;
        ajout(q, /^est$|^sont$|^désigne/.test(v) ? m[3] : `${v} ${m[3]}`, 'definition');
        continue;
      }
      if ((m = /^En (\d{3,4}),? (.{10,300})$/.exec(s)) || (m = /^Le (\d{1,2}(?:er)? \p{L}+ \d{3,4}),? (.{10,300})$/u.exec(s))) { ajout(/^\d+$/.test(m[1]) ? `Que se passe-t-il en ${m[1]} ?` : `Que se passe-t-il le ${m[1]} ?`, m[2], 'date'); continue; }
      // mot important (gras ou surligné) → phrase à trou
      const g = /\*\*([^*]{2,50})\*\*|==([^=]{2,50})==/.exec(p);
      if (g && mots(s) >= 6 && s.length <= 220) ajout(net(p.replace(g[0], '……')), g[1] || g[2], 'trou');
    }
  }
  return out;
}

/** Cartes → questions à choix : les mauvaises réponses sont prises parmi les autres cartes, les plus ressemblantes d'abord. */
export function questions(cartes, rnd = Math.random) {
  const l = cartes.filter((c) => c.r.length <= 160 && !c.r.includes('\n'));
  if (l.length < 4) return [];
  return l.map((c) => {
    const faux = l.filter((x) => x !== c && x.r.toLowerCase() !== c.r.toLowerCase()).map((x) => ({ r: x.r, d: (x.genre === c.genre ? 0 : 60) + Math.abs(x.r.length - c.r.length) + rnd() * 20 })).sort((a, b) => a.d - b.d);
    const uniques = [...new Map(faux.map((x) => [x.r.toLowerCase(), x.r])).values()].slice(0, 3);
    return { t: c.q, exp: '', reps: [{ t: c.r, ok: true }, ...uniques.map((t) => ({ t, ok: false }))] };
  }).filter((q) => q.reps.length === 4);
}
