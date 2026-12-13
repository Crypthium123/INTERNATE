// Les molécules en 3D : une bibliothèque, un constructeur, un quiz, des cristaux.
import { studio, h, fill, btn, choix, puces, bloc, fiche, saisie, champ, melanger, pris, quiz, bascule, nb } from './socle.js';
import { scene3d, boule, tige, etiquette, THREE } from './socle3d.js';
import { lireSmiles, placer, brute, angle, distance, familles, voisins } from '../logic/molecule.js';
import { joliFormule } from '../logic/labo.js';
import { ELEMENTS } from '../../data/elements.js';

const COUL = { H: '#f4f4f7', C: '#4a4a55', N: '#4f74ff', O: '#ff4d3f', F: '#7ee06a', Cl: '#3ecf5a', Br: '#b0452f', I: '#8a3fc7', S: '#ffd43b', P: '#ff9646', B: '#ffb3a7', Na: '#b08cff', Fe: '#d98a4a' };
const NOMS = { H: 'hydrogène', C: 'carbone', N: 'azote', O: 'oxygène', F: 'fluor', Cl: 'chlore', Br: 'brome', I: 'iode', S: 'soufre', P: 'phosphore', B: 'bore', Na: 'sodium', Fe: 'fer' };
const R = { H: 0.27, C: 0.42, N: 0.41, O: 0.4, F: 0.38, Cl: 0.52, Br: 0.58, I: 0.64, S: 0.52, P: 0.52, B: 0.44 };
const VDW = { H: 1.1, C: 1.7, N: 1.55, O: 1.52, F: 1.47, Cl: 1.75, Br: 1.85, I: 1.98, S: 1.8, P: 1.8, B: 1.9 };
// nom, écriture, groupe, à quoi ça sert
const M = [
  ['Eau', 'O', 'Simples', 'Coudée : c’est ce qui la rend polaire, donc bonne pour dissoudre.'], ['Dioxyde de carbone', 'O=C=O', 'Simples', 'Linéaire : ses deux liaisons polaires se compensent, elle est apolaire.'], ['Méthane', 'C', 'Simples', 'Le gaz de ville. Un tétraèdre parfait.'], ['Ammoniac', 'N', 'Simples', 'Une pyramide : le doublet de l’azote repousse les trois hydrogènes.'], ['Trifluorure de bore', 'FB(F)F', 'Simples', 'Plate, en triangle : le bore n’a pas de doublet.'], ['Éthylène', 'C=C', 'Simples', 'Plate : la double liaison empêche de tourner. Elle fait mûrir les fruits.'], ['Acétylène', 'C#C', 'Simples', 'Linéaire, triple liaison. Le gaz des chalumeaux.'], ['Acide sulfurique', 'OS(=O)(=O)O', 'Simples', 'L’acide des batteries de voiture.'],
  ['Éthanol', 'CCO', 'Organique', 'L’alcool des boissons et des gels désinfectants.'], ['Acide acétique', 'CC(=O)O', 'Organique', 'L’acide du vinaigre.'], ['Acétone', 'CC(=O)C', 'Organique', 'Le dissolvant pour vernis.'], ['Éthanal', 'CC=O', 'Organique', 'Ce que devient l’alcool dans le foie, et la cause de la gueule de bois.'], ['Benzène', 'C1=CC=CC=C1', 'Organique', 'L’anneau plat de six carbones, modèle des composés aromatiques.'], ['Butane', 'CCCC', 'Organique', 'Le gaz des briquets.'], ['Cyclohexane', 'C1CCCCC1', 'Organique', 'Pas plat du tout : il se plie en chaise ou en bateau.'], ['Éthanoate d’éthyle', 'CC(=O)OCC', 'Organique', 'Un ester, à l’odeur fruitée.'], ['Éther', 'CCOCC', 'Organique', 'Un des premiers anesthésiques.'], ['Naphtalène', 'C1=CC2=CC=CC=C2C=C1', 'Organique', 'Deux anneaux collés : les boules antimites.'],
  ['Glucose', 'OCC1OC(O)C(O)C(O)C1O', 'Vivant', 'Le carburant des cellules.'], ['Glycine', 'NCC(=O)O', 'Vivant', 'Le plus petit des acides aminés.'], ['Alanine', 'CC(N)C(=O)O', 'Vivant', 'Un acide aminé : amine d’un côté, acide de l’autre.'], ['Urée', 'NC(=O)N', 'Vivant', 'Le déchet que les reins éliminent.'], ['Acide lactique', 'CC(O)C(=O)O', 'Vivant', 'Fabriqué par les muscles sans oxygène, et par les yaourts.'], ['Glycérol', 'OCC(O)CO', 'Vivant', 'Le squelette des graisses.'], ['Adénine', 'NC1=NC=NC2=C1N=CN2', 'Vivant', 'Le A de l’ADN.'],
  ['Caféine', 'CN1C=NC2=C1C(=O)N(C)C(=O)N2C', 'Médicaments', 'Elle prend la place de la molécule qui donne sommeil.'], ['Aspirine', 'CC(=O)OC1=CC=CC=C1C(=O)O', 'Médicaments', 'Issue de l’écorce de saule, contre la douleur.'], ['Paracétamol', 'CC(=O)NC1=CC=C(O)C=C1', 'Médicaments', 'Contre la fièvre. Dangereux pour le foie à forte dose.'], ['Ibuprofène', 'CC(C)CC1=CC=C(C=C1)C(C)C(=O)O', 'Médicaments', 'Un anti-inflammatoire.'], ['Dopamine', 'NCCC1=CC=C(O)C(O)=C1', 'Médicaments', 'Un messager du cerveau, lié à la motivation.'], ['Vanilline', 'COC1=C(O)C=CC(=C1)C=O', 'Médicaments', 'L’arôme de la vanille.'],
];
const masse = (m) => m.at.reduce((s, a) => s + (ELEMENTS.find((e) => e.s === a.e)?.m || 0), 0);
const forme = (m) => {
  const v = voisins(m);
  const c = m.at.map((a, i) => [a, i]).filter(([a, i]) => a.e !== 'H' && v[i].length > 1);
  if (c.length !== 1) return null;
  const [a, i] = c[0];
  const n = v[i].length;
  const l = v[i].map((x) => x[0]);
  const ang = angle(m, l[0], i, l[1]);
  return { nom: n === 2 ? (ang > 170 ? 'linéaire' : 'coudée') : n === 3 ? (ang > 118 ? 'triangulaire plane' : 'pyramidale') : 'tétraédrique', ang, e: a.e };
};

export default function molecules(zone) {
  const s = scene3d({ label: 'Molécule en trois dimensions', distance: 8, haut: 1.5, tourne: 0.9, min: 2.5, max: 24 });
  const g = new THREE.Group();
  s.scene.add(g);
  let vue = 'boules';
  let mode = 'biblio';
  let groupe = 'Simples';
  let lettres = false;
  let courant = M[0];
  let mol = null;
  let sel = [];
  const anneauxSel = [];
  const corps = h('div', { class: 'pile-v' });
  const titre = h('strong', {});
  const sous = h('span', { 'aria-live': 'polite' });
  const cadrer = (r) => { const p = s.camera.position.clone().setLength(Math.max(4.6, r * 2.9)); s.camera.position.copy(p); };
  function dessiner() {
    s.vider(g);
    anneauxSel.length = 0;
    const V = mol.at.map((a) => new THREE.Vector3(...a.p));
    const ech = vue === 'pleine' ? (e) => VDW[e] || 1.7 : vue === 'tiges' ? () => 0.14 : (e) => R[e] || 0.45;
    mol.at.forEach((a, i) => { const b = boule(ech(a.e), COUL[a.e] || '#ccc', { roughness: 0.25 }); b.position.copy(V[i]); b.userData.i = i; g.add(b); if (lettres) { const t = etiquette(a.e, 0.42); t.position.copy(V[i]); g.add(t); } });
    if (vue !== 'pleine') {
      for (const [a, b, o] of mol.li) {
        const axe = V[b].clone().sub(V[a]).normalize();
        const autre = mol.li.find(([x, y]) => (x === a || y === a) && x !== b && y !== b);
        const ref = autre ? V[autre[0] === a ? autre[1] : autre[0]].clone().sub(V[a]) : new THREE.Vector3(0, 0, 1);
        const cote = ref.addScaledVector(axe, -ref.dot(axe));
        if (cote.length() < 0.1) cote.set(axe.y, -axe.x, 0.3).addScaledVector(axe, -(axe.y * axe.x - axe.x * axe.y + 0.3 * axe.z));
        cote.normalize();
        for (const d of { 1: [0], 2: [-0.13, 0.13], 3: [-0.18, 0, 0.18] }[o]) {
          const p = V[a].clone().addScaledVector(cote, d);
          const q = V[b].clone().addScaledVector(cote, d);
          const mi = p.clone().add(q).multiplyScalar(0.5);
          const r = vue === 'tiges' ? 0.1 : o === 1 ? 0.1 : 0.07;
          g.add(tige(p, mi, r, vue === 'tiges' ? COUL[mol.at[a].e] : '#c9c9d4'), tige(mi, q, r, vue === 'tiges' ? COUL[mol.at[b].e] : '#c9c9d4'));
        }
      }
    }
    marquer();
  }
  function marquer() {
    for (const a of anneauxSel.splice(0)) g.remove(a);
    for (const i of sel) { const a = new THREE.Mesh(new THREE.SphereGeometry((R[mol.at[i].e] || 0.45) * 1.35, 24, 16), new THREE.MeshBasicMaterial({ color: '#ffd43b', transparent: true, opacity: 0.45, depthWrite: false })); a.position.set(...mol.at[i].p); g.add(a); anneauxSel.push(a); }
  }
  function charger(m) {
    mol = m;
    sel = [];
    cadrer(Math.max(...mol.at.map((a) => Math.hypot(...a.p))));
    dessiner();
  }
  const infos = () => { const f = forme(mol); return fiche({ Formule: joliFormule(brute(mol)), 'Masse molaire': `${nb(masse(mol), 5)} g/mol`, Atomes: String(mol.at.length), Forme: f ? `${f.nom}, angle de ${nb(f.ang, 4)}°` : '', Famille: familles(mol).join(', ') }); };
  const aideMesure = () => h('p', { class: 'discret petit' }, 'Touche deux atomes pour leur distance, trois pour un angle.');
  function ouvrir(x) {
    courant = x;
    charger(placer(lireSmiles(x[1])));
    fill(titre, x[0]);
    fill(sous, joliFormule(brute(mol)));
    panneau();
  }
  const vues = () => [choix([['boules', 'Boules'], ['pleine', 'Volume réel'], ['tiges', 'Bâtons']], vue, (v) => { vue = v; dessiner(); }, 'Représentation'), bascule('Noms des atomes', lettres, (v) => { lettres = v; dessiner(); })];
  function panneau() {
    if (mode === 'biblio') fill(corps, puces(['Simples', 'Organique', 'Vivant', 'Médicaments'].map((x) => [x, x]), groupe, (v) => { groupe = v; ouvrir(M.find((m) => m[2] === v)); }, 'Groupe'), puces(M.filter((m) => m[2] === groupe).map((m) => [m[0], m[0]]), courant[0], (v) => ouvrir(M.find((m) => m[0] === v)), 'Molécule'), bloc(courant[0], h('p', {}, courant[3]), infos(), aideMesure()), bloc('Affichage', vues()));
    else if (mode === 'construire') {
      const err = h('p', { class: 'lab-rendu', 'aria-live': 'polite' });
      const det = h('div', {});
      const i = saisie({ value: 'CCO', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', maxlength: 60, oninput: () => essai() });
      const essai = () => { try { charger(placer(lireSmiles(i.value.trim()))); err.textContent = ''; i.removeAttribute('aria-invalid'); const c = M.find((m) => m[1] === i.value.trim()); fill(titre, c ? c[0] : joliFormule(brute(mol))); fill(sous, c ? joliFormule(brute(mol)) : familles(mol).join(', ') || 'Ta molécule'); fill(det, infos()); } catch (e) { err.textContent = `${e.message}.`; i.setAttribute('aria-invalid', 'true'); } };
      const mettre = (t) => { i.setRangeText(t, i.selectionStart, i.selectionEnd, 'end'); i.focus(); essai(); };
      fill(corps, h('p', {}, 'Écris les atomes à la suite : les hydrogènes s’ajoutent tout seuls.'), champ('Ta molécule', i, { aide: '= double liaison, # triple, ( ) une branche, deux fois le même chiffre pour fermer un cycle' }), h('div', { class: 'rang' }, ['C', 'O', 'N', 'Cl', '=', '#', '(', ')'].map((t) => h('button', { class: 'btn sm', type: 'button', onclick: () => mettre(t) }, t)), btn('Effacer', () => { i.value = 'C'; essai(); }, 'eraser', 'sm')), err, bloc('Ce que tu as fait', det, aideMesure()), bloc('Essaie', puces([['CCCCO', 'Un alcool'], ['CCC(=O)O', 'Un acide'], ['CC(C)C', 'Une branche'], ['C1CCCC1', 'Un cycle'], ['CCN', 'Une amine']], '', (v) => { i.value = v; essai(); }, 'Exemples')), bloc('Affichage', vues()));
      essai();
    } else if (mode === 'quiz') {
      const z = h('div', {});
      fill(corps, z);
      quiz(z, () => {
        const x = pris(M);
        const t = Math.floor(Math.random() * 3);
        charger(placer(lireSmiles(x[1])));
        fill(titre, 'À toi');
        fill(sous, 'Tourne la molécule pour répondre');
        const f = familles(mol);
        if (t === 0 && f.length === 1) return { q: `Regarde la molécule. Quelle est sa famille ?`, reps: [f[0], ...melanger(['alcool', 'cétone', 'acide carboxylique', 'ester', 'alcène', 'alcane', 'amide', 'amine'].filter((y) => y !== f[0])).slice(0, 3)], bon: f[0], exp: `C’est : ${x[0].toLowerCase()}.` };
        if (t === 1 && forme(mol)) { const b = forme(mol).nom; return { q: 'Quelle est la forme de cette molécule ?', reps: [b, ...['linéaire', 'coudée', 'triangulaire plane', 'pyramidale', 'tétraédrique'].filter((y) => y !== b).slice(0, 3)], bon: b, exp: `${x[0]} : ${x[3]}` }; }
        const b = joliFormule(brute(mol));
        const faux = melanger(M.map((m) => joliFormule(brute(lireSmiles(m[1])))).filter((y) => y !== b));
        return { q: 'Quelle est la formule de cette molécule ?', reps: [b, ...new Set(faux)].slice(0, 4), bon: b, exp: `C’est : ${x[0].toLowerCase()}.` };
      });
    } else cristal('sel');
  }
  function cristal(type) {
    s.vider(g);
    mol = null;
    sel = [];
    const C = {
      sel: ['Chlorure de sodium', 'NaCl, le sel de cuisine', 'Chaque sodium est entouré de six chlores, et inversement : un cube parfait. Voilà pourquoi les grains de sel sont cubiques.', () => { const l = []; for (let a = -2; a < 2; a++) for (let b = -2; b < 2; b++) for (let c = -2; c < 2; c++) l.push([(a + b + c) % 2 ? 'Na' : 'Cl', a + 0.5, b + 0.5, c + 0.5]); return [l, 1.02, 1.35]; }],
      diamant: ['Diamant', 'du carbone pur', 'Chaque carbone tient quatre voisins en tétraèdre : la matière naturelle la plus dure.', () => { const l = []; for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) for (let c = 0; c < 2; c++) for (const [x, y, z] of [[0, 0, 0], [0, 2, 2], [2, 0, 2], [2, 2, 0], [1, 1, 1], [1, 3, 3], [3, 1, 3], [3, 3, 1]]) l.push(['C', (a * 4 + x - 3.5) / 1.6, (b * 4 + y - 3.5) / 1.6, (c * 4 + z - 3.5) / 1.6]); return [l, 1.15, 1]; }],
      graphite: ['Graphite', 'du carbone pur aussi', 'Les mêmes atomes que le diamant, mais en feuilles qui glissent : c’est la mine de ton crayon.', () => { const l = []; for (let k = -1; k < 2; k++) for (let a = -3; a < 4; a++) for (let b = -2; b < 3; b++) for (const d of [0, 1]) { const x = a * 1.732 + (b % 2 ? 0.866 : 0) + (k ? 0.866 : 0); const z = b * 1.5 + d * 0.5; l.push(['C', x * 0.95 - 0.4, k * 2.1, z * 0.95 - 0.3]); if (d) l.at(-1)[1] += 0.823; } return [l, 1.05, 1]; }],
      fer: ['Fer', 'un métal', 'Un atome à chaque coin du cube, un au centre. Les électrons passent de l’un à l’autre : le métal conduit le courant.', () => { const l = []; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (let c = -1; c < 2; c++) { l.push(['Fe', a * 1.6, b * 1.6, c * 1.6]); if (a < 1 && b < 1 && c < 1) l.push(['Fe', a * 1.6 + 0.8, b * 1.6 + 0.8, c * 1.6 + 0.8]); } return [l, 1.42, 1.1]; }],
    };
    const [nom, f, txt, gen] = C[type];
    const [l, lien, e] = gen();
    const V = l.map((a) => new THREE.Vector3(a[1], a[2], a[3]).multiplyScalar(e));
    l.forEach((a, i) => { const b = boule({ Na: 0.3, Cl: 0.5, C: 0.24, Fe: 0.4 }[a[0]], COUL[a[0]], a[0] === 'Fe' ? { metalness: 0.75, roughness: 0.25 } : {}); b.position.copy(V[i]); g.add(b); });
    for (let i = 0; i < V.length; i++) for (let j = i + 1; j < V.length; j++) if (V[i].distanceTo(V[j]) < lien * e) g.add(tige(V[i], V[j], 0.045, '#9a9aa8'));
    cadrer(4.2);
    fill(titre, nom);
    fill(sous, f);
    fill(corps, puces(Object.entries(C).map(([k, v]) => [k, v[0]]), type, cristal, 'Cristal'), bloc(nom, h('p', {}, txt)));
  }
  s.toucher(() => (mol ? g.children.filter((o) => o.userData.i !== undefined) : []), (t) => {
    if (!mol || mode === 'quiz') return;
    if (!t) { sel = []; marquer(); return; }
    const i = t.object.userData.i;
    sel = sel.includes(i) ? sel.filter((x) => x !== i) : sel.length >= 3 ? [i] : [...sel, i];
    marquer();
    const n = sel.map((x) => mol.at[x].e);
    fill(sous, sel.length === 1 ? `Un atome : ${NOMS[n[0]]}` : sel.length === 2 ? `Distance ${n[0]}–${n[1]} : ${nb(distance(mol, ...sel) * 100, 3)} pm` : sel.length === 3 ? `Angle ${n.join('–')} : ${nb(angle(mol, ...sel), 4)}°` : joliFormule(brute(mol)));
  });
  studio(zone, { scene: s.el, legende: [titre, sous], barre: [choix([['biblio', 'Bibliothèque'], ['construire', 'Construire'], ['cristaux', 'Cristaux'], ['quiz', 'Quiz']], mode, (v) => { mode = v; if (v === 'biblio') ouvrir(courant); else panneau(); }, 'Mode')], panneau: [corps] });
  ouvrir(M[0]);
}
