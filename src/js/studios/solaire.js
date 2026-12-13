// Le système solaire.
import { studio, h, fill, puces, bloc, fiche, curseur, choix, bascule, saisie, champ } from './socle.js';
import { scene3d, etoiles, halo, texteCanvas, etiquette, THREE } from './socle3d.js';
import { textureTerre } from './terre.js';

// nom, rayon km, distance Mkm, année (jours), jour (h), gravité, température, lunes, couleurs, un fait
const P = [
  ['Mercure', 2440, 57.9, 88, 1407.6, 3.7, '-173 à 427 °C', 'aucune', ['#8f8780', '#b9afa5', '#6b645f'], 'Une journée, d’un lever de soleil au suivant, y dure deux années de Mercure.'],
  ['Vénus', 6052, 108.2, 224.7, 5832.5, 8.9, '464 °C', 'aucune', ['#e6c07a', '#f3dba6', '#c7994f'], 'La plus chaude : son épaisse atmosphère de CO₂ garde la chaleur. Elle tourne à l’envers.'],
  ['Terre', 6371, 149.6, 365.25, 23.9, 9.81, '15 °C en moyenne', '1', null, 'La seule planète connue avec de l’eau liquide en surface et de la vie.'],
  ['Mars', 3390, 227.9, 687, 24.6, 3.7, '-65 °C en moyenne', '2', ['#c1552d', '#e07c4f', '#8f3a1e'], 'Son plus haut volcan, Olympus Mons, culmine à plus de 21 km.'],
  ['Jupiter', 69911, 778.5, 4331, 9.9, 24.8, '-110 °C', 'plus de 90', ['#d9a679', '#f0dcc0', '#a8714a', '#e8c49b'], 'La plus grosse : plus de mille Terre y tiendraient. Sa tache rouge est une tempête.'],
  ['Saturne', 58232, 1432, 10747, 10.7, 10.4, '-140 °C', 'plus de 140', ['#e6cf9c', '#f5e6c0', '#c4a66d'], 'Ses anneaux sont faits de glace et de roche. Elle est moins dense que l’eau.'],
  ['Uranus', 25362, 2867, 30589, 17.2, 8.9, '-195 °C', 'plus de 25', ['#9fe0e6', '#bdecef', '#7fc9d1'], 'Elle roule sur le côté : son axe est penché de 98°.'],
  ['Neptune', 24622, 4515, 59800, 16.1, 11.2, '-200 °C', 'plus de 14', ['#3f66d9', '#6b8cf0', '#2a48a8'], 'Des vents à plus de 2 000 km/h, les plus rapides du système solaire.'],
];
const bruit = (nom, c) => texteCanvas(1024, 512, (x, W, H) => {
  x.fillStyle = c[0];
  x.fillRect(0, 0, W, H);
  let g = nom.length * 7919;
  const al = () => { g = (g * 16807) % 2147483647; return g / 2147483647; };
  if (['Jupiter', 'Saturne', 'Uranus', 'Neptune', 'Vénus'].includes(nom)) {
    for (let i = 0; i < 46; i++) {
      const y = al() * H;
      const e = 4 + al() * 26;
      const a = al() * 7;
      x.fillStyle = c[Math.floor(al() * c.length)];
      x.globalAlpha = 0.18 + al() * 0.3;
      x.beginPath();
      for (let u = 0; u <= W; u += 8) x.lineTo(u, y + Math.sin((u / W) * Math.PI * 2 * (2 + (i % 5)) + a) * 5);
      for (let u = W; u >= 0; u -= 8) x.lineTo(u, y + e + Math.sin((u / W) * Math.PI * 2 * (3 + (i % 4)) + a) * 5);
      x.fill();
    }
  } else {
    for (let i = 0; i < 900; i++) {
      const a = al() * W;
      const b = al() * H;
      const r = 2 + al() * al() * 44;
      x.globalAlpha = 0.05 + al() * 0.16;
      x.fillStyle = c[Math.floor(al() * c.length)];
      for (const d of [-W, 0, W]) { x.beginPath(); x.ellipse(a + d, b, r / Math.max(0.2, Math.sin((b / H) * Math.PI)), r, 0, 0, 7); x.fill(); }
    }
  }
  x.globalAlpha = 1;
  if (nom === 'Jupiter') { x.fillStyle = '#b8542f'; x.beginPath(); x.ellipse(680, 335, 62, 30, 0, 0, 7); x.fill(); x.strokeStyle = '#f0dcc0'; x.lineWidth = 5; x.stroke(); }
  if (nom === 'Mars') { x.fillStyle = '#f4ece4'; x.fillRect(0, 0, W, 20); x.fillRect(0, H - 16, W, 16); }
});
const anneaux = () => texteCanvas(256, 256, (x) => { const g = x.createRadialGradient(128, 128, 75, 128, 128, 128); for (const [k, v] of [[0, 0.15], [0.2, 0.75], [0.45, 0.55], [0.62, 0.8], [0.7, 0.05], [0.75, 0.6], [1, 0.25]]) g.addColorStop(k, `rgba(232,212,165,${v})`); x.fillStyle = g; x.fillRect(0, 0, 256, 256); });

export default function solaire(zone) {
  const s = scene3d({ label: 'Système solaire à tourner', distance: 30, haut: 15, tourne: 0.15, min: 3, max: 90, lumiere: false });
  const lum = new THREE.PointLight(0xfff2d8, 3.4, 0, 0);
  const face = new THREE.DirectionalLight(0xffffff, 0);
  face.position.set(-6, 8, 14);
  const sol = new THREE.Mesh(new THREE.SphereGeometry(1.7, 64, 48), new THREE.MeshBasicMaterial({ map: bruit('Soleil', ['#ffb52e', '#ffd86b', '#ff8c1a', '#fff1b8']) }));
  const lueur = halo(2.7, 0xffa02e, 3);
  s.scene.add(etoiles(3000, 320), new THREE.AmbientLight(0x8890b0, 0.55), lum, face, sol, lueur);
  let vitesse = 20;
  let jours = 0;
  let mode = 'orbites';
  let choisi = 2;
  let suivre = false;
  const pl = P.map((p, i) => {
    const grand = new THREE.Group();
    const r = 0.16 + Math.sqrt(p[1] / 69911) * 0.95;
    const m = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 40), new THREE.MeshStandardMaterial({ roughness: 0.9, map: p[8] ? bruit(p[0], p[8]) : textureTerre({ couleur: (z) => (z.r === 'Antarctique' || z.n === 'Groenland' ? '#f4f7fb' : z.r === 'Afrique' ? '#b9a25a' : '#4f9a4f'), mer: '#1c4fa8', bord: 'transparent' }, 2048) }));
    m.scale.setScalar(r);
    grand.add(m);
    if (p[0] === 'Saturne') { const a = new THREE.Mesh(new THREE.RingGeometry(1.35, 2.3, 96), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, transparent: true, map: anneaux() })); a.rotation.x = -1.15; m.add(a); }
    if (p[0] === 'Terre') { const l = new THREE.Mesh(new THREE.SphereGeometry(0.24, 24, 16), new THREE.MeshStandardMaterial({ color: 0xbdbdc4 })); const pv = new THREE.Group(); l.position.x = 2.1; pv.add(l); m.add(pv); m.userData.lune = pv; }
    m.rotation.z = { Uranus: 1.7, Saturne: 0.47, Terre: 0.41, Mars: 0.44 }[p[0]] || 0.05;
    m.userData.i = i;
    const e = etiquette(p[0], 0.75);
    grand.add(e);
    const R = 3.2 + i * 2.15 + (i > 3 ? 1.6 : 0);
    const o = new THREE.Line(new THREE.BufferGeometry().setFromPoints(Array.from({ length: 181 }, (_, k) => new THREE.Vector3(Math.cos((k * Math.PI) / 90) * R, 0, Math.sin((k * Math.PI) / 90) * R))), new THREE.LineBasicMaterial({ color: 0x6f7bb5, transparent: true, opacity: 0.55 }));
    s.scene.add(grand, o);
    return { p, grand, m, e, r, R, o };
  });
  const corps = h('div', { class: 'pile-v' });
  const temps = h('strong', {});
  const sous = h('span', {});
  const poids = saisie({ value: '60', inputmode: 'decimal', oninput: () => peser() });
  const res = h('p', { class: 'lab-rendu ok' });
  const peser = () => { const v = Number(poids.value.replace(',', '.')); const p = P[choisi]; res.textContent = v > 0 && v < 1000 ? `Sur ${p[0]}, ta balance afficherait ${((v * p[5]) / 9.81).toLocaleString('fr-FR', { maximumFractionDigits: 1 })} kg.` : 'Écris ta masse en kilos.'; };
  const tri = puces(P.map((p, i) => [i, p[0]]), choisi, (i) => choisir(Number(i)), 'Planète');
  function choisir(i, centre = true) {
    choisi = i;
    tri.set(i);
    const p = P[i];
    const lu = (p[2] * 1e6) / 299792;
    fill(corps, tri, bloc(p[0], h('p', {}, p[9]), fiche({ Rayon: `${p[1].toLocaleString('fr-FR')} km`, 'Distance au Soleil': `${p[2].toLocaleString('fr-FR')} millions de km`, 'Trajet de la lumière': `${Math.floor(lu / 60)} min ${Math.round(lu % 60)} s`, 'Son année': p[3] < 800 ? `${Math.round(p[3])} jours` : `${(p[3] / 365.25).toLocaleString('fr-FR', { maximumFractionDigits: 1 })} ans`, 'Sa rotation': p[4] > 100 ? `${Math.round(p[4] / 24)} jours` : `${p[4].toLocaleString('fr-FR')} heures`, Température: p[6], Lunes: p[7], Gravité: `${p[5].toLocaleString('fr-FR')} N/kg` })),
      bloc('Combien je pèse là-bas ?', champ('Ta masse sur Terre (kg)', poids), res),
      mode === 'orbites' ? bloc('Le temps', curseur('Vitesse', { min: 0, max: 200, val: vitesse, unite: 'jours par seconde' }, (v) => { vitesse = v; }), bascule('Suivre cette planète', suivre, (v) => { suivre = v; if (v) viser(); else { s.controles.target.set(0, 0, 0); s.aller(new THREE.Vector3(0, 15, 30)); } })) : null);
    peser();
    if (centre && (suivre || mode === 'tailles')) viser();
  }
  const viser = () => { const g = pl[choisi]; s.controles.target.copy(g.grand.position); s.aller(g.grand.position.clone().add(new THREE.Vector3(0.6, 0.5, 1).normalize().multiplyScalar(mode === 'tailles' ? Math.max(6, g.m.scale.x * 5) : g.r * 6 + 1))); };
  function ranger() {
    const t = mode === 'tailles';
    lueur.visible = !t;
    sol.visible = !t;
    lum.intensity = t ? 0 : 3.4;
    face.intensity = t ? 2.6 : 0;
    let x = -21;
    for (const g of pl) {
      const vrai = (g.p[1] / 69911) * 5;
      g.o.visible = !t;
      g.m.scale.setScalar(t ? vrai : g.r);
      if (t) { const r = Math.max(0.6, vrai) * (g.p[0] === 'Saturne' ? 2 : 1); x += r; g.grand.position.set(x, 0, 0); x += r + 0.7; }
      g.e.position.y = g.m.scale.x + (t ? 1 : 0.55);
      g.e.scale.set(t ? 5 : 4, t ? 0.94 : 0.75, 1);
    }
    s.controles.target.set(t ? 3 : 0, 0, 0);
    s.aller(t ? new THREE.Vector3(3, 7, 46) : new THREE.Vector3(0, 15, 30));
    fill(sous, t ? 'Les vraies tailles, côte à côte. Touche une planète.' : 'Distances et tailles rapprochées pour tout voir.');
    choisir(choisi, false);
  }
  s.chaque((dt) => {
    sol.rotation.y += dt * 0.05;
    if (mode === 'orbites') jours += dt * vitesse;
    for (const g of pl) {
      if (mode === 'orbites') { const a = -(jours / g.p[3]) * Math.PI * 2 - g.p[2] * 1.7; g.grand.position.set(Math.cos(a) * g.R, 0, Math.sin(a) * g.R); }
      g.m.rotation.y += dt * 0.35;
      if (g.m.userData.lune) g.m.userData.lune.rotation.y = (jours / 27.3) * Math.PI * 2;
    }
    if (suivre && mode === 'orbites') { const g = pl[choisi].grand.position; const d = g.clone().sub(s.controles.target); s.controles.target.copy(g); s.camera.position.add(d); }
    const n = jours / 365.25;
    temps.textContent = mode === 'orbites' ? `${n.toLocaleString('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} ${n >= 2 ? 'ans écoulés' : 'an écoulé'}` : 'À la même échelle';
  });
  s.toucher(() => pl.map((g) => g.m), (t) => { let o = t?.object; while (o && o.userData.i === undefined) o = o.parent; if (o) choisir(o.userData.i); });
  studio(zone, { scene: s.el, cls: 'nuit', legende: [temps, sous], barre: [choix([['orbites', 'Les orbites'], ['tailles', 'Les tailles']], mode, (v) => { mode = v; suivre = false; ranger(); }, 'Vue')], panneau: [corps] });
  ranger();
  s.camera.position.set(0, 15, 30);
}
