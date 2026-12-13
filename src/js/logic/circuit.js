// Résout un circuit : chaque pièce relie deux points de la grille. Loi des nœuds, avec des résistances.
const R = { fil: 0.001, ampere: 0.001, lampe: 10, resistance: 100, pile: 0.5, del: 30 };
/** pieces : [{ type, a, b, val?, ouvert? }] → la même longueur : [{ u, i }] et `court` si court-circuit. */
export function resoudreCircuit(pieces) {
  const noeuds = [...new Set(pieces.flatMap((p) => [p.a, p.b]))];
  const id = new Map(noeuds.map((x, i) => [x, i]));
  const n = noeuds.length;
  const etat = pieces.map((p) => p.type === 'del'); // une DEL d'abord supposée passante
  let sol = null;
  for (let tour = 0; tour < 12; tour++) {
    const A = Array.from({ length: n }, () => new Array(n + 1).fill(0));
    for (let i = 0; i < n; i++) A[i][i] += 1e-9; // fuite vers la masse : aucune matrice singulière
    pieces.forEach((p, k) => {
      const r = p.type === 'volt' || p.ouvert ? 1e7 : p.type === 'del' && !etat[k] ? 1e7 : p.type === 'resistance' ? p.val || 100 : R[p.type] ?? 0.001;
      const a = id.get(p.a);
      const b = id.get(p.b);
      const g = 1 / r;
      A[a][a] += g; A[b][b] += g; A[a][b] -= g; A[b][a] -= g;
      const e = p.type === 'pile' ? p.val || 9 : p.type === 'del' && etat[k] ? -1.8 : 0;
      A[b][n] += e * g; A[a][n] -= e * g;
    });
    for (let c = 0; c < n; c++) {
      let m = c;
      for (let l = c + 1; l < n; l++) if (Math.abs(A[l][c]) > Math.abs(A[m][c])) m = l;
      [A[c], A[m]] = [A[m], A[c]];
      for (let l = 0; l < n; l++) { if (l === c || !A[l][c]) continue; const f = A[l][c] / A[c][c]; for (let k = c; k <= n; k++) A[l][k] -= f * A[c][k]; }
    }
    const V = A.map((l, i) => l[n] / l[i]);
    sol = pieces.map((p, k) => {
      const u = V[id.get(p.a)] - V[id.get(p.b)];
      const r = p.type === 'volt' || p.ouvert ? 1e7 : p.type === 'del' && !etat[k] ? 1e7 : p.type === 'resistance' ? p.val || 100 : R[p.type] ?? 0.001;
      const e = p.type === 'pile' ? p.val || 9 : p.type === 'del' && etat[k] ? -1.8 : 0;
      return { u, i: (u + e) / r };
    });
    // le courant ne passe dans une DEL que de a vers b, au-dessus de son seuil
    let change = false;
    pieces.forEach((p, k) => { if (p.type !== 'del') return; const on = etat[k] ? sol[k].i > 0 : sol[k].u > 1.8; if (on !== etat[k]) { etat[k] = on; change = true; } });
    if (!change) break;
  }
  const net = (x) => (Math.abs(x) < 1e-5 ? 0 : x);
  return { l: (sol || []).map((s) => ({ u: net(s.u), i: net(s.i) })), court: (sol || []).some((s, k) => pieces[k].type === 'pile' && Math.abs(s.i) > 8) };
}
