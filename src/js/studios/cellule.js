// Le vivant en 3D : cellules, ADN, cœur, neurone. Toucher pour comprendre, puis se tester.
import { studio, h, fill, btn, choix, puces, bloc, melanger, pris, bascule, chiffre, versFiches } from './socle.js';
import { scene3d, boule, tige, etiquette, THREE } from './socle3d.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.4, ...o });
const tube = (pts, r, c, o) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => V3(...p))), pts.length * 12, r, 14), mat(c, o));
let graine = 5;
const al = () => { graine = (graine * 16807) % 2147483647; return graine / 2147483647; };
const a = (m, x, y, z) => { m.position.set(x, y, z); return m; };
const demi = (r, c, o = {}) => new THREE.Mesh(new THREE.SphereGeometry(r, 64, 40, 0, Math.PI * 2, 0, Math.PI), mat(c, { transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false, ...o }));
const gr = (...l) => { const g = new THREE.Group(); g.add(...l); return g; };

function mito(x, y, z, r) { const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.46, 12, 24), mat('#ff6b5e')); const pl = [0, 1, 2, 3].map((i) => a(new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.035, 8, 24), mat('#ffb3a7')), 0, -0.2 + i * 0.135, 0)); for (const p of pl) p.rotation.x = Math.PI / 2; const g = gr(m, ...pl); g.position.set(x, y, z); g.rotation.set(r, r * 2, r * 1.3); return g; }
const reticulum = () => gr(...[0, 1, 2, 3].map((i) => tube(Array.from({ length: 9 }, (_, k) => { const t = -1.1 + k * 0.28; const R = 1.12 + i * 0.15; return [Math.cos(t) * R, Math.sin(k * 1.4 + i) * 0.14, Math.sin(t) * R]; }), 0.055, '#4fd6c0')), ...Array.from({ length: 40 }, () => { const t = -1.1 + al() * 2.2; const R = 1.1 + Math.floor(al() * 4) * 0.15; return a(boule(0.03, '#141417'), Math.cos(t) * R, 0.08, Math.sin(t) * R); }));
const golgi = (x, y, z) => { const g = gr(...[0, 1, 2, 3, 4].map((i) => { const m = new THREE.Mesh(new THREE.TorusGeometry(0.5 - i * 0.05, 0.055, 10, 40, 2.4), mat('#ff9646')); m.position.y = i * 0.12; m.rotation.x = Math.PI / 2; return m; }), a(boule(0.08, '#ffb980'), 0.1, 0.75, 0.2), a(boule(0.07, '#ffb980'), -0.2, -0.2, 0.4)); g.position.set(x, y, z); return g; };
const noyau = (r = 0.85) => gr(new THREE.Mesh(new THREE.SphereGeometry(r, 48, 32), mat('#b08cff', { transparent: true, opacity: 0.72 })), a(boule(r * 0.34, '#6333c4'), 0.15, 0.1, 0.1), ...Array.from({ length: 6 }, (_, i) => tube(Array.from({ length: 6 }, () => [al() * r - r / 2, al() * r - r / 2, al() * r - r / 2]), 0.02, i % 2 ? '#3f2a80' : '#5a3fb0')));
const ribos = (R, n) => gr(...Array.from({ length: n }, () => { const v = V3(al() - 0.5, al() - 0.5, al() - 0.5).normalize().multiplyScalar(R * (0.55 + al() * 0.35)); return a(boule(0.04, '#ffd43b'), v.x, v.y, v.z); }));

function adn() {
  const g = {};
  const T = 22;
  const b1 = []; const b2 = [];
  const paires = { A: [], T: [], G: [], C: [] };
  for (let i = 0; i < T; i++) {
    const t = i * 0.58; const y = (i - T / 2) * 0.27;
    const p = V3(Math.cos(t), y, Math.sin(t)); const q = V3(Math.cos(t + 2.5), y, Math.sin(t + 2.5));
    b1.push(p.toArray()); b2.push(q.toArray());
    const m = p.clone().add(q).multiplyScalar(0.5);
    const [x, z] = pris([['A', 'T'], ['T', 'A'], ['G', 'C'], ['C', 'G']]);
    paires[x].push(tige(p, m, 0.085, { A: '#ff6b5e', T: '#4cc3f7', G: '#3ecf7f', C: '#ffd43b' }[x]));
    paires[z].push(tige(m, q, 0.085, { A: '#ff6b5e', T: '#4cc3f7', G: '#3ecf7f', C: '#ffd43b' }[z]));
  }
  g.squelette = gr(tube(b1, 0.13, '#b08cff'), tube(b2, 0.13, '#8f6bf0'));
  for (const k of 'ATGC') g[k] = gr(...paires[k]);
  return g;
}
const SUJETS = {
  animale: ['Cellule animale', [
    ['Membrane plasmique', 'Elle entoure la cellule et choisit ce qui entre et ce qui sort.', () => demi(2.5, '#ffb3a7'), [0, 2.5, 0]],
    ['Noyau', 'Il garde l’ADN, le plan de toute la cellule.', () => noyau(), [0, 0.95, 0]],
    ['Mitochondries', 'Les centrales : elles fabriquent l’énergie, l’ATP, avec du sucre et de l’oxygène.', () => gr(mito(-1.5, 0.6, 0.6, 0.6), mito(0.4, -1.5, 1, 1.4), mito(-0.8, 1.2, -1.1, 2.2), mito(-1.2, -1.1, -0.9, 0.2)), [-1.5, 1.05, 0.6]],
    ['Réticulum endoplasmique', 'Des replis où sont fabriquées et transportées les protéines.', reticulum, [1.45, 0.4, 0]],
    ['Appareil de Golgi', 'Le centre de tri : il finit, emballe et expédie les protéines.', () => golgi(-0.6, -1.3, 1.1), [-0.6, -0.5, 1.2]],
    ['Ribosomes', 'Les petites usines qui assemblent les protéines en lisant l’ARN.', () => ribos(2.4, 110), [1.2, 1.5, 0.8]],
    ['Centrioles', 'Ils organisent le partage des chromosomes pendant la division.', () => { const g = gr(...[0, 1].map((i) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.42, 9), mat('#4cc3f7', { flatShading: true })); m.rotation.z = i * 1.57; m.position.x = i * 0.3; return m; })); g.position.set(0.9, 1.3, -0.8); return g; }, [1, 1.75, -0.8]],
  ], 8],
  vegetale: ['Cellule végétale', [
    ['Paroi', 'Une coque rigide de cellulose : c’est elle qui tient la plante debout.', () => new THREE.Mesh(new THREE.BoxGeometry(4.6, 3.6, 3.4), mat('#3ecf7f', { transparent: true, opacity: 0.13, side: THREE.DoubleSide, depthWrite: false })), [0, 2, 0]],
    ['Vacuole', 'Une grande poche d’eau qui gonfle la cellule. Vide, la plante fane.', () => { const m = new THREE.Mesh(new THREE.SphereGeometry(1.15, 40, 28), mat('#4cc3f7', { transparent: true, opacity: 0.5 })); m.scale.set(1.15, 0.95, 0.9); return m; }, [0, 1.1, 0.4]],
    ['Chloroplastes', 'Ils captent la lumière pour fabriquer du sucre : c’est la photosynthèse.', () => gr(...[[-1.7, 1.1, 0.8], [1.7, 1.1, 0.5], [1.6, -1.2, 0.9], [-0.2, -1.4, 1.1], [0.4, 1.4, -1], [-1.8, -0.2, -1.1]].map(([x, y, z], i) => { const g = gr(new THREE.Mesh(new THREE.SphereGeometry(0.36, 28, 18), mat('#1fa254')), ...[-0.12, 0.06, 0.2].map((d) => a(new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.3, 16), mat('#0a6a35')), d, 0, 0.12))); g.scale.set(1, 0.62, 0.7); g.position.set(x, y, z); g.rotation.z = i; return g; })), [1.7, 1.5, 0.5]],
    ['Noyau', 'Il garde l’ADN, poussé sur le côté par la vacuole.', () => { const n = noyau(0.62); n.position.set(-1.5, -0.95, 0.5); return n; }, [-1.5, -0.2, 0.6]],
    ['Mitochondries', 'Elles produisent l’énergie, de jour comme de nuit.', () => gr(mito(1.2, 0.2, -1.1, 0.8), mito(-0.9, 1.3, 0.9, 1.9)), [-0.9, 1.75, 0.9]],
    ['Appareil de Golgi', 'Il trie et expédie les protéines.', () => golgi(1.3, -0.6, 1), [1.4, 0.2, 1]],
  ], 8.5],
  adn: ['ADN', [
    ['Les deux brins', 'Le squelette en sucres et phosphates, enroulé en double hélice.', null, [1.2, 3.1, 0]],
    ['Adénine (A)', 'Elle s’accroche toujours à la thymine, par deux liaisons hydrogène.', null, null],
    ['Thymine (T)', 'La partenaire de l’adénine. Dans l’ARN, l’uracile la remplace.', null, null],
    ['Guanine (G)', 'Elle s’accroche toujours à la cytosine, par trois liaisons hydrogène.', null, null],
    ['Cytosine (C)', 'La partenaire de la guanine.', null, null],
  ], 8],
  neurone: ['Neurone', [
    ['Corps cellulaire', 'Il contient le noyau et additionne tous les messages reçus.', () => a(gr(new THREE.Mesh(new THREE.SphereGeometry(0.7, 40, 28), mat('#ffb35c', { transparent: true, opacity: 0.85 })), boule(0.26, '#6333c4')), -2.4, 0, 0), [-2.4, 0.95, 0]],
    ['Dendrites', 'Les antennes : elles reçoivent les messages des autres neurones.', () => gr(...Array.from({ length: 9 }, (_, i) => { const t = 0.9 + (i / 9) * 4.5; const c = Math.cos(t); const n = Math.sin(t); return gr(tube([[-2.4 + c * 0.6, n * 0.6, 0], [-2.4 + c * 1.2, n * 1.15, al() - 0.5], [-2.4 + c * 1.8, n * 1.7 + 0.2, al() - 0.5]], 0.07, '#ff9646'), tube([[-2.4 + c * 1.2, n * 1.15, 0], [-2.4 + c * 1.5, n * 1.7, 0.5]], 0.045, '#ff9646')); })), [-3.4, 1.6, 0]],
    ['Axone', 'Le câble : le message électrique file dedans, dans un seul sens.', () => tube([[-1.8, 0, 0], [-0.5, 0.15, 0.1], [1, -0.1, 0], [2.6, 0.05, 0]], 0.09, '#ffd43b'), [0.4, -0.5, 0]],
    ['Gaine de myéline', 'Elle isole l’axone : le message saute d’un anneau à l’autre, jusqu’à 120 m/s.', () => gr(...[-1.2, -0.4, 0.4, 1.2, 2].map((x) => { const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.36, 10, 20), mat('#f4f1ea', { transparent: true, opacity: 0.9 })); m.rotation.z = Math.PI / 2; m.position.set(x, x < 0.2 ? 0.1 : -0.05, 0.04); return m; })), [0.4, 0.6, 0]],
    ['Synapses', 'Le bout : il libère des messagers chimiques vers le neurone suivant.', () => gr(...Array.from({ length: 6 }, (_, i) => { const y = (i - 2.5) * 0.42; const z = (i % 2) * 0.5 - 0.25; return gr(tube([[2.6, 0.05, 0], [3.1, y * 0.6, z * 0.5], [3.6, y, z]], 0.05, '#ffd43b'), a(boule(0.13, '#3ecf7f'), 3.65, y, z)); })), [3.7, 1.5, 0]],
  ], 9],
  coeur: ['Cœur', [
    ['Ventricule gauche', 'Le plus musclé : il envoie le sang riche en oxygène vers tout le corps.', () => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 28), mat('#e8352b')); m.scale.set(0.85, 1.3, 0.85); m.position.set(0.5, -0.6, 0); m.rotation.z = 0.25; return m; }, [1.6, -0.9, 0.3]],
    ['Ventricule droit', 'Il envoie le sang pauvre en oxygène vers les poumons.', () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.9, 40, 28), mat('#5a7bff')); m.scale.set(0.8, 1.15, 0.8); m.position.set(-0.6, -0.5, 0.35); m.rotation.z = 0.2; return m; }, [-1.5, -0.9, 0.5]],
    ['Oreillette gauche', 'Elle reçoit le sang oxygéné qui revient des poumons.', () => a(boule(0.66, '#ff8078'), 0.75, 0.95, -0.15), [1.75, 1, 0]],
    ['Oreillette droite', 'Elle reçoit le sang qui revient du corps.', () => a(boule(0.66, '#8fa8ff'), -0.8, 0.9, 0.1), [-1.75, 0.9, 0.2]],
    ['Aorte', 'La plus grosse artère : elle part vers tout le corps.', () => tube([[0.3, 0.4, 0.1], [0.2, 1.6, 0.2], [0.2, 2.3, 0], [0.8, 2.5, -0.5], [1.1, 1.8, -1]], 0.24, '#ff4d3f'), [0.5, 2.95, 0]],
    ['Artère pulmonaire', 'La seule artère au sang pauvre en oxygène : elle va aux poumons.', () => gr(tube([[-0.4, 0.4, 0.7], [-0.2, 1.4, 0.7], [0.1, 1.8, 0.4], [1.4, 2, 0.1]], 0.2, '#4f74ff'), tube([[0, 1.75, 0.5], [-0.8, 1.9, 0.2], [-1.5, 2, 0]], 0.17, '#4f74ff')), [-1.4, 2.4, 0.2]],
    ['Veines caves', 'Elles ramènent au cœur le sang du corps.', () => gr(tube([[-1, 2.6, -0.1], [-0.95, 1.6, 0], [-0.9, 1.1, 0]], 0.2, '#2f4ce0'), tube([[-0.95, 0.5, -0.2], [-0.95, -0.8, -0.5], [-0.8, -2, -0.6]], 0.2, '#2f4ce0')), [-1.5, -1.9, -0.5]],
  ], 8],
};

export default function cellule(zone, ctx) {
  const s = scene3d({ label: 'Schéma en trois dimensions', distance: 8, haut: 2, tourne: 0.5, min: 3, max: 18 });
  const g = new THREE.Group();
  s.scene.add(g);
  let sujet = 'animale';
  let mode = 'explorer';
  let actif = -1;
  let noms = false;
  let parts = [];
  let etqs = [];
  let q = null;
  const corps = h('div', { class: 'pile-v' });
  const legende = h('div', { 'aria-live': 'polite' });
  const liste = () => SUJETS[sujet][1];
  function construire() {
    s.vider(g);
    graine = 5;
    const [, l, d] = SUJETS[sujet];
    const A = sujet === 'adn' ? adn() : null;
    parts = l.map(([, , f, e], i) => { const p = A ? [A.squelette, A.A, A.T, A.G, A.C][i] : f(); p.traverse((o) => { o.userData.i = i; if (o.material) o.userData.op = o.material.opacity; }); g.add(p); return p; });
    etqs = l.map(([n, , , e], i) => { if (!e) return null; const t = etiquette(n, 0.3); t.position.set(...e); t.visible = noms; g.add(t); return t; });
    s.camera.position.setLength(d);
    choisir(-1);
  }
  const allumer = (i, c = '#ffd43b') => parts.forEach((p, k) => p.traverse((o) => { if (!o.material) return; o.material.emissive?.set(k === i ? c : '#000'); o.material.emissiveIntensity = k === i ? 0.42 : 0; o.material.transparent = true; o.material.opacity = i >= 0 && k !== i ? Math.min(o.userData.op, 0.2) : o.userData.op; }));
  function choisir(i) {
    actif = i;
    allumer(i);
    const x = liste()[i];
    fill(legende, x ? [h('strong', {}, x[0]), h('span', {}, x[1])] : [h('strong', {}, SUJETS[sujet][0]), h('span', {}, 'Touche une partie pour savoir à quoi elle sert')]);
    if (mode === 'explorer') panneau();
  }
  function panneau() {
    const choixSujet = puces(Object.entries(SUJETS).map(([k, v]) => [k, v[0]]), sujet, (v) => { sujet = v; construire(); if (mode === 'test') tester(); }, 'Modèle');
    if (mode === 'explorer') fill(corps, choixSujet, bloc('Les parties', h('div', { class: 'st-liste' }, liste().map(([n], i) => h('button', { type: 'button', 'aria-pressed': String(i === actif), onclick: () => choisir(i === actif ? -1 : i) }, n)))), bascule('Afficher les noms', noms, (v) => { noms = v; for (const e of etqs) if (e) e.visible = v; }), btn('En faire des fiches', () => versFiches(ctx.user, SUJETS[sujet][0], 'svt', liste().map((x) => [x[0], x[1]])), 'layers'));
    else fill(corps, choixSujet, h('p', {}, 'Touche la bonne partie sur le modèle, ou dans la liste.'), h('div', { class: 'st-chiffres' }, chiffre(`${q.bons}/${liste().length}`, 'trouvées')), h('div', { class: 'st-liste' }, q.ordre.map((i) => h('button', { type: 'button', disabled: q.faits.has(i), onclick: () => repondre(i) }, liste()[i][0]))), btn('Recommencer', tester, 'reset'));
  }
  function tester() { q = { l: melanger(liste().map((_, i) => i)), ordre: melanger(liste().map((_, i) => i)), bons: 0, faits: new Set(), rate: false }; for (const e of etqs) if (e) e.visible = false; suivant(); }
  function suivant(msg) {
    allumer(-1);
    if (!q.l.length) fill(legende, h('strong', {}, `${q.bons} sur ${liste().length} du premier coup`), h('span', {}, q.bons === liste().length ? 'Sans faute !' : 'Recommence pour tout avoir'));
    else fill(legende, h('strong', {}, liste()[q.l[0]][1]), h('span', {}, msg || 'Qu’est-ce que c’est ?'));
    panneau();
  }
  function repondre(i) {
    if (!q.l.length || q.faits.has(i)) return;
    if (i === q.l[0]) { if (!q.rate) q.bons += 1; q.rate = false; q.faits.add(i); q.l.shift(); allumer(i, '#3ecf7f'); setTimeout(() => suivant(`${liste()[i][0]} : oui ! Et celle-ci ?`), 500); } else { q.rate = true; allumer(i, '#ff6b5e'); fill(legende.lastChild, `Non, ça c’est : ${liste()[i][0].toLowerCase()}.`); }
  }
  // Le modèle est touché par la partie la plus petite sous le doigt, pas par son enveloppe transparente.
  s.toucher(() => g.children, (t) => {
    if (!t) return;
    let i = t.object.userData.i;
    if (i === 0 && ['animale', 'vegetale'].includes(sujet)) { const d = new THREE.Raycaster(s.camera.position, t.point.clone().sub(s.camera.position).normalize()).intersectObjects(g.children, true).find((x) => x.object.userData.i > 0); if (d) i = d.object.userData.i; }
    if (i === undefined) return;
    if (mode === 'test') repondre(i); else choisir(i);
  });
  let coeur = 0;
  s.chaque((dt) => { if (sujet === 'coeur') { coeur += dt; const k = (coeur % 0.9) / 0.9; const b = 1 + 0.06 * Math.exp(-((k - 0.15) ** 2) / 0.004) + 0.03 * Math.exp(-((k - 0.4) ** 2) / 0.005); g.scale.setScalar(b); } else g.scale.setScalar(1); });
  studio(zone, { scene: s.el, legende, barre: [choix([['explorer', 'Explorer'], ['test', 'Me tester']], mode, (v) => { mode = v; construire(); if (v === 'test') tester(); }, 'Mode')], panneau: [corps] });
  construire();
}
