// Le squelette en 3D : tourner, toucher un os, se tester.
import { studio, h, fill, btn, choix, puces, bloc, chiffre, melanger, versFiches } from './socle.js';
import { scene3d, THREE } from './socle3d.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const mat = () => new THREE.MeshStandardMaterial({ color: '#efe6d2', roughness: 0.55 });
/** Un os long : fin au milieu, épais aux deux bouts. */
function long(a, b, r, R = r * 1.75) {
  const A = V(...a); const B = V(...b); const L = A.distanceTo(B);
  const pts = []; for (let i = 0; i <= 24; i++) { const u = i / 24; const bout = Math.min(u, 1 - u); const e = bout < 0.16 ? R * Math.sqrt(1 - ((bout - 0.08) / 0.1) ** 2 || 0) || R * 0.6 : r; pts.push(new THREE.Vector2(i === 0 || i === 24 ? 0.001 : Math.max(r * 0.75, bout < 0.16 ? Math.max(r, Number.isFinite(e) ? e : r) : r + (R - r) * Math.max(0, 1 - (bout - 0.16) * 7) * 0.35), (u - 0.5) * L)); }
  const m = new THREE.Mesh(new THREE.LatheGeometry(pts, 20), mat());
  m.position.copy(A).add(B).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(V(0, 1, 0), B.clone().sub(A).normalize());
  return m;
}
const ov = (x, y, z, a, b, c, rx = 0, rz = 0) => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 20), mat()); m.scale.set(a, b, c); m.position.set(x, y, z); m.rotation.set(rx, 0, rz); return m; };
const arc = (pts, r) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => V(...p))), 40, r, 10), mat());
const duo = (f) => [...[f(1)].flat(), ...[f(-1)].flat()];
const OS = [
  ['Crâne', 'Huit os soudés qui protègent le cerveau.', () => { const c = ov(0, 3.62, -0.04, 0.4, 0.45, 0.5); const f = ov(0, 3.33, 0.22, 0.29, 0.28, 0.22); const n = ov(0, 3.3, 0.43, 0.06, 0.08, 0.03); const o = [0.13, -0.13].map((x) => ov(x, 3.43, 0.39, 0.09, 0.085, 0.07)); for (const m of [...o, n]) m.material.color.set('#17151a'); return [c, f, n, ...o]; }],
  ['Mandibule', 'L’os de la mâchoire du bas, le seul mobile de la face.', () => [arc([[-0.27, 3.3, -0.02], [-0.25, 3.1, 0.08], [-0.13, 2.99, 0.35], [0, 2.97, 0.4], [0.13, 2.99, 0.35], [0.25, 3.1, 0.08], [0.27, 3.3, -0.02]], 0.06), ...Array.from({ length: 8 }, (_, i) => ov((i - 3.5) * 0.052, 3.09, 0.38 - Math.abs(i - 3.5) * 0.02, 0.022, 0.04, 0.02))]],
  ['Vertèbres cervicales', 'Les sept vertèbres du cou. La première est l’atlas, la deuxième l’axis.', () => vert(2.98, 7, 0.1, 0.095, (i) => -0.1 + Math.sin(i / 2.2) * 0.04)],
  ['Vertèbres thoraciques', 'Les douze vertèbres du dos : chacune porte une paire de côtes.', () => vert(2.28, 12, 0.135, 0.12, (i) => -0.14 - Math.sin((i / 11) * Math.PI) * 0.15)],
  ['Vertèbres lombaires', 'Les cinq vertèbres du bas du dos, les plus grosses.', () => vert(0.66, 5, 0.155, 0.16, (i) => -0.13 + Math.sin((i / 4) * Math.PI) * 0.09)],
  ['Sacrum et coccyx', 'Cinq vertèbres soudées, puis le reste de notre queue d’ancêtre.', () => { const m = new THREE.Mesh(new THREE.ConeGeometry(0.27, 0.6, 5), mat()); m.rotation.x = Math.PI + 0.25; m.scale.z = 0.45; m.position.set(0, -0.38, -0.18); return [m]; }],
  ['Clavicule', 'Elle relie le sternum à l’épaule.', () => duo((s) => arc([[0.07 * s, 2.36, 0.22], [0.3 * s, 2.45, 0.22], [0.55 * s, 2.42, 0.08], [0.76 * s, 2.45, -0.02]], 0.052))],
  ['Scapula', 'L’omoplate : un triangle plat dans le dos.', () => duo((s) => { const g = new THREE.Shape(); g.moveTo(0, 0); g.lineTo(0.52, 0.08); g.lineTo(0.12, -0.78); g.closePath(); const m = new THREE.Mesh(new THREE.ExtrudeGeometry(g, { depth: 0.05, bevelSize: 0.03, bevelThickness: 0.03 }), mat()); m.scale.x = s; m.material.side = THREE.DoubleSide; m.position.set(0.3 * s, 2.28, -0.44); m.rotation.y = -0.28 * s; return m; })],
  ['Sternum', 'L’os plat devant la poitrine, où s’attachent les côtes.', () => [ov(0, 2.26, 0.27, 0.13, 0.15, 0.05, -0.2), ov(0, 1.9, 0.38, 0.085, 0.36, 0.045, -0.15), ov(0, 1.5, 0.42, 0.04, 0.09, 0.03)]],
  ['Côtes', 'Douze paires. Les deux dernières, flottantes, ne rejoignent pas le sternum.', () => Array.from({ length: 12 }, (_, i) => duo((s) => { const y = 2.28 - i * 0.135; const l = 0.34 + Math.sin(Math.min(1, (i + 1) / 8) * 1.7) * 0.42 - Math.max(0, i - 8) * 0.09; const p = 0.3 + Math.sin(Math.min(1, i / 7) * 1.6) * 0.16; const bas = y - 0.18 - i * 0.024; const pts = [[0.1 * s, y, -0.2], [l * 0.75 * s, y + 0.03, -0.36], [l * s, y - 0.1, -0.02]]; if (i < 10) pts.push([l * 0.76 * s, bas, p * 0.85], [0.11 * s, bas + 0.07 + Math.max(0, i - 6) * 0.12, p]); else pts.push([l * 0.85 * s, bas + 0.03, 0.18]); return arc(pts, 0.037); })).flat()],
  ['Humérus', 'L’os du bras, de l’épaule au coude.', () => duo((s) => [long([0.86 * s, 2.34, -0.06], [1.02 * s, 1.02, -0.06], 0.075, 0.14), ov(0.8 * s, 2.32, -0.06, 0.14, 0.14, 0.14)])],
  ['Radius', 'L’os de l’avant-bras du côté du pouce.', () => duo((s) => long([1.09 * s, 0.98, -0.02], [1.28 * s, -0.14, 0.1], 0.047, 0.075))],
  ['Ulna', 'L’os de l’avant-bras côté petit doigt. Sa pointe, c’est le coude.', () => duo((s) => long([0.99 * s, 1.08, -0.1], [1.14 * s, -0.14, 0.02], 0.05, 0.085))],
  ['Carpe', 'Les huit petits os du poignet.', () => duo((s) => Array.from({ length: 8 }, (_, i) => ov((1.17 + (i % 4) * 0.055) * s, -0.2 - Math.floor(i / 4) * 0.08, 0.06 + (i % 4) * 0.015, 0.042, 0.042, 0.04)))],
  ['Métacarpiens et phalanges', 'La paume et les doigts : 19 os par main.', () => duo((s) => Array.from({ length: 5 }, (_, i) => { const x = 1.13 + i * 0.068; const pouce = i === 4; const l = [0.19, 0.22, 0.23, 0.21, 0.15][i]; let y = -0.34; let xx = x; const o = []; for (let k = 0; k < (pouce ? 3 : 4); k++) { const ll = k ? l * (0.72 - k * 0.14) : l; const dx = pouce ? 0.1 : (i - 1.5) * 0.02; o.push(long([xx * s, y, 0.08], [(xx + dx) * s, y - ll, 0.1 + k * 0.02], 0.022, 0.036)); xx += dx; y -= ll + 0.012; } return o; }).flat())],
  ['Os coxal', 'L’os de la hanche : ilium, ischium et pubis soudés.', () => duo((s) => { const g = new THREE.Mesh(new THREE.SphereGeometry(0.46, 28, 16, 0, 3.6, 0.35, 1.15), mat()); g.material.side = THREE.DoubleSide; g.scale.set(0.85, 1.05, 0.62); g.position.set(0.3, -0.22, -0.08); g.rotation.set(0.2, -0.7, 0.35); const t = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.06, 12, 26), mat()); t.position.set(0.24 * s, -0.68, 0.04); t.rotation.y = 0.5 * s; const p = arc([[0.02 * s, -0.56, 0.16], [0.22 * s, -0.5, 0.13], [0.4 * s, -0.34, 0.02]], 0.065); const c = ov(0.42 * s, -0.4, -0.02, 0.16, 0.16, 0.14); const mg = new THREE.Group(); mg.add(g); mg.scale.x = s; return [mg, t, p, c]; })],
  ['Fémur', 'L’os de la cuisse : le plus long et le plus solide du corps.', () => duo((s) => [ov(0.46 * s, -0.42, 0.02, 0.13, 0.13, 0.13), arc([[0.46 * s, -0.42, 0.02], [0.58 * s, -0.5, 0], [0.64 * s, -0.62, -0.02]], 0.075), long([0.64 * s, -0.5, -0.02], [0.44 * s, -2.2, 0.04], 0.092, 0.16), ov(0.36 * s, -2.2, 0.02, 0.11, 0.11, 0.13), ov(0.52 * s, -2.2, 0.02, 0.11, 0.11, 0.13)])],
  ['Patella', 'La rotule, devant le genou.', () => duo((s) => ov(0.44 * s, -2.17, 0.2, 0.1, 0.115, 0.055))],
  ['Tibia', 'Le gros os de la jambe, celui du choc sous la table.', () => duo((s) => long([0.43 * s, -2.28, 0.03], [0.41 * s, -3.75, 0], 0.085, 0.17))],
  ['Fibula', 'L’os fin de la jambe, autrefois appelé péroné.', () => duo((s) => long([0.6 * s, -2.42, -0.06], [0.53 * s, -3.84, -0.04], 0.038, 0.062))],
  ['Tarse', 'Les sept os de l’arrière du pied, dont le talon (calcanéus).', () => duo((s) => [ov(0.43 * s, -3.95, 0, 0.12, 0.12, 0.17), ov(0.43 * s, -4.08, -0.2, 0.11, 0.13, 0.19), ov(0.4 * s, -4.03, 0.19, 0.1, 0.075, 0.1), ov(0.51 * s, -4.06, 0.19, 0.08, 0.065, 0.12)])],
  ['Métatarsiens et orteils', 'L’avant du pied : 19 os par pied.', () => duo((s) => Array.from({ length: 5 }, (_, i) => { const x = 0.33 + i * 0.07; const g = i ? 0.026 : 0.04; const L = 0.36 - i * 0.02; return [long([(0.37 + i * 0.04) * s, -4.06, 0.28], [x * s, -4.14, 0.28 + L], g, g * 1.5), long([x * s, -4.15, 0.3 + L], [x * s, -4.16, 0.44 + L - i * 0.015], g * 0.9, g * 1.35)]; }).flat())],
];
function vert(y0, n, pas, r, z) { const o = []; for (let i = 0; i < n; i++) { const y = y0 - i * pas; const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, pas * 0.68, 20), mat()); m.position.set(0, y, z(i)); const e = arc([[0, y, z(i) - r * 0.7], [0, y - pas * 0.4, z(i) - r * 1.8]], r * 0.24); const a = arc([[-r * 1.7, y, z(i) - r * 0.6], [0, y + 0.01, z(i) - r * 0.4], [r * 1.7, y, z(i) - r * 0.6]], r * 0.2); o.push(m, e, a); } return o; }
const ZONES = { 'Tout': [0, -0.1, 11.6], 'Tête': [0, 3.4, 3], 'Tronc': [0, 1.5, 4.8], 'Bras': [0.9, 0.9, 4.4], 'Jambes': [0.3, -2.3, 5.6] };

export default function squelette(zone, ctx) {
  const S = scene3d({ label: 'Squelette humain en 3D. Flèches pour tourner.', distance: 11.6, haut: 0, tourne: 0.5, min: 1.6, max: 16, fov: 48 });
  S.controles.target.set(0, -0.1, 0);
  S.camera.position.set(2.2, 0.2, 11.4);
  const tout = new THREE.Group();
  S.scene.add(tout);
  const groupes = OS.map(([nom, , f]) => { const g = new THREE.Group(); g.add(...f().flat(3)); g.userData.nom = nom; g.traverse((o) => { if (o.isMesh) o.userData.base = o.material.color.clone(); }); tout.add(g); return g; });
  let sel = -1;
  let mode = 'voir';
  let but = null;
  let serie = [];
  let score = 0;
  let total = 0;
  const legende = h('div', { 'aria-live': 'polite' });
  const corps = h('div', { class: 'pile-v' });
  const peindre = (marque = {}) => groupes.forEach((g, i) => g.traverse((o) => { if (!o.isMesh) return; o.material.color.copy(o.userData.base); const c = marque[i] || (i === sel ? '#ffb01f' : null); if (c && o.userData.base.r > 0.1) o.material.color.set(c); o.material.emissive.set(c || '#000'); o.material.emissiveIntensity = c ? 0.22 : 0; }));
  const choisir = (i) => { sel = i; peindre(); if (i >= 0) { fill(legende, h('strong', {}, OS[i][0]), h('span', {}, OS[i][1])); if (but === null && mode === 'voir') panneau(); } else { fill(legende, h('strong', {}, '206 os'), h('span', {}, 'Touche un os pour savoir son nom')); if (mode === 'voir') panneau(); } };
  const viser = (k) => { const [x, y, d] = ZONES[k]; cibleT = V(x, y, 0); S.aller(V(x + d * 0.22, y + d * 0.04, d)); };
  let cibleT = null;
  S.chaque((dt) => { if (!cibleT) return; S.controles.target.lerp(cibleT, Math.min(1, dt * 5)); if (S.controles.target.distanceTo(cibleT) < 0.01) cibleT = null; });
  function question() { if (!serie.length) serie = melanger(OS.map((_, i) => i)); but = serie.pop(); sel = -1; peindre(); fill(legende, h('strong', {}, `Touche : ${OS[but][0]}`), h('span', {}, 'Tourne le squelette pour le trouver')); panneau(); }
  S.toucher(() => tout.children, (imp) => {
    let o = imp?.object;
    while (o && !o.userData.nom) o = o.parent;
    const i = o ? groupes.indexOf(o) : -1;
    if (mode === 'voir') { choisir(i); return; }
    if (i < 0 || but === null) return;
    total += 1;
    const ok = i === but;
    if (ok) score += 1;
    peindre({ [but]: '#3ecf7f', ...(ok ? {} : { [i]: '#ff6b5e' }) });
    fill(legende, h('strong', {}, ok ? 'Oui !' : `Non, c’est : ${OS[i][0]}`), h('span', {}, ok ? OS[i][1] : `En vert : ${OS[but][0]}.`));
    but = null;
    panneau();
    setTimeout(() => { if (mode === 'tester' && but === null) question(); }, ok ? 1400 : 2600);
  });
  function panneau() {
    fill(corps, choix([['voir', 'Apprendre'], ['tester', 'Me tester']], mode, (v) => { mode = v; but = null; score = 0; total = 0; if (v === 'tester') question(); else choisir(-1); }, 'Mode'), bloc('Regarder', puces(Object.keys(ZONES).map((z) => [z, z]), '', viser, 'Zone')),
      mode === 'voir' ? [bloc('Les os', h('div', { class: 'st-liste' }, OS.map(([n], i) => h('button', { type: 'button', 'aria-pressed': String(i === sel), onclick: () => choisir(i) }, n)))), btn('En faire des fiches', () => versFiches(ctx.user, 'Le squelette', ctx.m.id, OS.map(([n, t]) => [n, t])), 'layers')] : [h('div', { class: 'st-chiffres' }, chiffre(score, 'trouvés'), chiffre(total, 'essais')), but !== null ? btn('Passer', question, 'right') : null]);
  }
  studio(zone, { scene: S.el, legende, panneau: [corps], aide: 'Modèle simplifié' });
  choisir(-1);
  panneau();
}
