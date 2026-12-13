/** Lit les fiches de cours. Lignes : @outil, * notion, + méthode, = exemple, ! piège, ? question | bonne | fausses >> explication. */
export function lireGuides(src) {
  const G = {};
  let g = null;
  for (const l of src.split(/\r?\n/)) {
    const t = l.slice(1).trim();
    if (l[0] === '@') g = G[t] ||= { notions: [], methode: [], exemples: [], pieges: [], questions: [] };
    else if (!g || !t) continue;
    else if (l[0] === '*') { const i = t.indexOf(' : '); g.notions.push(i < 0 ? ['', t] : [t.slice(0, i), t.slice(i + 3)]); }
    else if (l[0] === '+') g.methode.push(t);
    else if (l[0] === '=') g.exemples.push(t);
    else if (l[0] === '!') g.pieges.push(t);
    else if (l[0] === '?') { const [q, exp] = t.split(' >> '); const [enonce, bon, ...faux] = q.split(' | ').map((x) => x.trim()); g.questions.push({ q: enonce, reps: [bon, ...faux], bon, exp: exp || '' }); }
  }
  return G;
}
