// Calculs de thermodynamique et de cinétique, sans affichage (testés à part).
const R = 8.314;

/** Les matériaux à chauffer : capacité thermique massique (J/(kg·K)), changements d'état. */
export const MATERIAUX = {
  eau: { nom: 'Eau', solide: 2100, liquide: 4180, gaz: 2010, fusion: [0, 334e3], vapo: [100, 2257e3] },
  fer: { nom: 'Fer', solide: 450 },
  alu: { nom: 'Aluminium', solide: 897 },
  cuivre: { nom: 'Cuivre', solide: 385 },
  huile: { nom: 'Huile', liquide: 2000 },
  air: { nom: 'Air', gaz: 1005 },
};
/** Les parois : conductivité thermique λ en W/(m·K). */
export const PAROIS = {
  laine: { nom: 'Laine de verre', l: 0.04 }, polystyrene: { nom: 'Polystyrène', l: 0.035 }, bois: { nom: 'Bois', l: 0.15 },
  brique: { nom: 'Brique', l: 0.84 }, beton: { nom: 'Béton', l: 1.75 }, verre: { nom: 'Verre', l: 1 },
};

/** Pression d'un gaz parfait (Pa) : n en mol, T en K, V en m³. */
export const gazParfait = (n, T, V) => (n * R * T) / V;

const fr = (v) => Number(v.toPrecision(3)).toLocaleString('fr-FR');
/** Chauffer ou refroidir m kg de T1 à T2 (°C). Renvoie { Q (J, négatif si on refroidit), points [[énergie cumulée, T]], paliers, etapes }. */
export function chauffer(cle, m, T1, T2) {
  const M = MATERIAUX[cle];
  const sens = T2 >= T1 ? 1 : -1;
  const etat = (T) => (M.vapo && T > M.vapo[0] ? 'gaz' : M.fusion && T > M.fusion[0] ? 'liquide' : M.fusion ? 'solide' : M.solide ? 'solide' : M.liquide ? 'liquide' : 'gaz');
  const NOMS = { solide: 'solide', liquide: 'liquide', gaz: 'gaz' };
  const seuils = [];
  if (M.fusion) seuils.push({ t: M.fusion[0], L: M.fusion[1], nom: 'fusion' });
  if (M.vapo) seuils.push({ t: M.vapo[0], L: M.vapo[1], nom: 'ébullition' });
  const points = [[0, T1]];
  const paliers = [];
  const etapes = [];
  let T = T1;
  let E = 0;
  let Q = 0;
  const morceau = (a, b) => {
    if (a === b) return;
    const c = M[etat((a + b) / 2)];
    const q = m * c * (b - a);
    Q += q; E += Math.abs(q);
    points.push([E, b]);
    etapes.push(`${NOMS[etat((a + b) / 2)][0].toUpperCase()}${NOMS[etat((a + b) / 2)].slice(1)} de ${fr(a)} à ${fr(b)} °C : Q = m × c × ΔT = ${fr(m)} × ${fr(c)} × ${fr(b - a)} = ${fr(q / 1000)} kJ`);
  };
  const ordre = [...seuils].sort((a, b) => sens * (a.t - b.t));
  for (const s of ordre) {
    if ((sens > 0 && s.t > T && s.t < T2) || (sens < 0 && s.t < T && s.t > T2)) {
      morceau(T, s.t);
      const q = sens * m * s.L;
      Q += q; E += Math.abs(q);
      paliers.push([E - Math.abs(q) / 2, s.t, sens > 0 ? s.nom : s.nom === 'fusion' ? 'solidification' : 'liquéfaction']);
      points.push([E, s.t]);
      etapes.push(`${sens > 0 ? s.nom[0].toUpperCase() + s.nom.slice(1) : s.nom === 'fusion' ? 'Solidification' : 'Liquéfaction'} à ${fr(s.t)} °C : Q = m × L = ${fr(m)} × ${fr(s.L / 1000)} kJ/kg = ${fr(q / 1000)} kJ (la température ne bouge pas)`);
      T = s.t;
    }
  }
  morceau(T, T2);
  if (!etapes.length) etapes.push('Rien à faire : les deux températures sont égales.');
  else etapes.push(`Total : ${fr(Q / 1000)} kJ`);
  return { Q, points, paliers, etapes };
}

/** Loi de Newton : température après t (mêmes unités que tau). */
export const refroidir = (T0, Ta, tau, t) => Ta + (T0 - Ta) * Math.exp(-t / tau);

/** Flux à travers une paroi : e en m, S en m², ΔT en K. */
export function flux(cle, e, S, dT) {
  const Rth = e / (PAROIS[cle].l * S);
  return { Rth, phi: dT / Rth };
}

/** [A](t) pour une réaction d'ordre 0, 1 ou 2. */
export function concentration(ordre, k, A0, t) {
  if (ordre === 0) return Math.max(0, A0 - k * t);
  if (ordre === 1) return A0 * Math.exp(-k * t);
  return A0 / (1 + k * A0 * t);
}
/** Temps de demi-réaction. */
export const demiVie = (ordre, k, A0) => (ordre === 0 ? A0 / (2 * k) : ordre === 1 ? Math.LN2 / k : 1 / (k * A0));
/** Combien de fois plus vite qu'à 20 °C (Ea en kJ/mol, T en K). */
export const arrhenius = (Ea, T) => Math.exp(((-Ea * 1000) / R) * (1 / T - 1 / 293.15));
