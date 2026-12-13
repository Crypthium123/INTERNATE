// Les 118 éléments. Famille : n non-métal, g gaz noble, a alcalin, t alcalino-terreux, m métal de transition, p métal pauvre, d métalloïde, h halogène, l lanthanide, c actinide.
export const FAMILLES = { n: ['Non-métal', 'vert'], g: ['Gaz noble', 'violet'], a: ['Métal alcalin', 'rouge'], t: ['Métal alcalino-terreux', 'orange'], m: ['Métal de transition', 'jaune'], p: ['Métal pauvre', 'bleu'], d: ['Métalloïde', 'menthe'], h: ['Halogène', 'cyan'], l: ['Lanthanide', 'rose'], c: ['Actinide', 'ardoise'] };
const BRUT = `H,Hydrogène,1.008,n;He,Hélium,4.0026,g;Li,Lithium,6.94,a;Be,Béryllium,9.0122,t;B,Bore,10.81,d;C,Carbone,12.011,n;N,Azote,14.007,n;O,Oxygène,15.999,n;F,Fluor,18.998,h;Ne,Néon,20.180,g;Na,Sodium,22.990,a;Mg,Magnésium,24.305,t;Al,Aluminium,26.982,p;Si,Silicium,28.085,d;P,Phosphore,30.974,n;S,Soufre,32.06,n;Cl,Chlore,35.45,h;Ar,Argon,39.95,g;K,Potassium,39.098,a;Ca,Calcium,40.078,t;Sc,Scandium,44.956,m;Ti,Titane,47.867,m;V,Vanadium,50.942,m;Cr,Chrome,51.996,m;Mn,Manganèse,54.938,m;Fe,Fer,55.845,m;Co,Cobalt,58.933,m;Ni,Nickel,58.693,m;Cu,Cuivre,63.546,m;Zn,Zinc,65.38,m;Ga,Gallium,69.723,p;Ge,Germanium,72.630,d;As,Arsenic,74.922,d;Se,Sélénium,78.971,n;Br,Brome,79.904,h;Kr,Krypton,83.798,g;Rb,Rubidium,85.468,a;Sr,Strontium,87.62,t;Y,Yttrium,88.906,m;Zr,Zirconium,91.224,m;Nb,Niobium,92.906,m;Mo,Molybdène,95.95,m;Tc,Technétium,97,m;Ru,Ruthénium,101.07,m;Rh,Rhodium,102.91,m;Pd,Palladium,106.42,m;Ag,Argent,107.87,m;Cd,Cadmium,112.41,m;In,Indium,114.82,p;Sn,Étain,118.71,p;Sb,Antimoine,121.76,d;Te,Tellure,127.60,d;I,Iode,126.90,h;Xe,Xénon,131.29,g;Cs,Césium,132.91,a;Ba,Baryum,137.33,t;La,Lanthane,138.91,l;Ce,Cérium,140.12,l;Pr,Praséodyme,140.91,l;Nd,Néodyme,144.24,l;Pm,Prométhium,145,l;Sm,Samarium,150.36,l;Eu,Europium,151.96,l;Gd,Gadolinium,157.25,l;Tb,Terbium,158.93,l;Dy,Dysprosium,162.50,l;Ho,Holmium,164.93,l;Er,Erbium,167.26,l;Tm,Thulium,168.93,l;Yb,Ytterbium,173.05,l;Lu,Lutécium,174.97,l;Hf,Hafnium,178.49,m;Ta,Tantale,180.95,m;W,Tungstène,183.84,m;Re,Rhénium,186.21,m;Os,Osmium,190.23,m;Ir,Iridium,192.22,m;Pt,Platine,195.08,m;Au,Or,196.97,m;Hg,Mercure,200.59,m;Tl,Thallium,204.38,p;Pb,Plomb,207.2,p;Bi,Bismuth,208.98,p;Po,Polonium,209,p;At,Astate,210,h;Rn,Radon,222,g;Fr,Francium,223,a;Ra,Radium,226,t;Ac,Actinium,227,c;Th,Thorium,232.04,c;Pa,Protactinium,231.04,c;U,Uranium,238.03,c;Np,Neptunium,237,c;Pu,Plutonium,244,c;Am,Américium,243,c;Cm,Curium,247,c;Bk,Berkélium,247,c;Cf,Californium,251,c;Es,Einsteinium,252,c;Fm,Fermium,257,c;Md,Mendélévium,258,c;No,Nobélium,259,c;Lr,Lawrencium,262,c;Rf,Rutherfordium,267,m;Db,Dubnium,268,m;Sg,Seaborgium,269,m;Bh,Bohrium,270,m;Hs,Hassium,269,m;Mt,Meitnérium,278,m;Ds,Darmstadtium,281,m;Rg,Roentgenium,282,m;Cn,Copernicium,285,m;Nh,Nihonium,286,p;Fl,Flérovium,289,p;Mc,Moscovium,290,p;Lv,Livermorium,293,p;Ts,Tennesse,294,h;Og,Oganesson,294,g`;
const GAZ = [0, 2, 10, 18, 36, 54, 86, 118];
export const ELEMENTS = BRUT.split(';').map((t, i) => {
  const [s, n, m, f] = t.split(',');
  const z = i + 1;
  const p = GAZ.findIndex((k) => z <= k);
  const k = z - GAZ[p - 1]; // rang dans la période
  const long = GAZ[p] - GAZ[p - 1];
  let g = null;
  let x;
  let y = p;
  if (long === 32 && k >= 3 && k <= 17) { x = k + 1; y = p + 3; } else { g = long === 32 && k > 17 ? k - 14 : long === 2 ? (k === 1 ? 1 : 18) : long === 8 && k > 2 ? k + 10 : k; x = g; }
  return { z, s, n, m: Number(m), f, p, g, x, y };
});
const PAR = new Map(ELEMENTS.map((e) => [e.s, e]));
export const masse = (s) => PAR.get(s)?.m;
