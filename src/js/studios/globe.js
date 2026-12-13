// Le globe : tourner, toucher un pays, se tester.
import { studio, h, fill, btn, choix, puces, bloc, fiche, saisie, champ, melanger, bascule, chiffre } from './socle.js';
import { scene3d, etoiles, halo, THREE } from './socle3d.js';
import { pays, peindre, couleurDe, paysEn, surSphere } from './terre.js';
import { sansAccent } from '../core/texte.js';

export default function globe(zone, ctx) {
  const mem = ctx.memoire('globe', { record: {} });
  const s = scene3d({ label: 'Globe terrestre à tourner', distance: 3.1, haut: 1.1, tourne: 0.35, min: 1.35, max: 5, lumiere: false });
  s.scene.add(etoiles(2400, 120), halo(1.19, 0x6d8dff, 1.5));
  const amb = new THREE.AmbientLight(0xffffff, 2.6);
  const soleil = new THREE.DirectionalLight(0xfff4dd, 0);
  s.scene.add(amb, soleil);
  const k = document.createElement('canvas');
  k.width = 4096;
  k.height = 2048;
  const x = k.getContext('2d');
  const tex = new THREE.CanvasTexture(k);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  const terre = new THREE.Mesh(new THREE.SphereGeometry(1, 96, 64), new THREE.MeshLambertMaterial({ map: tex }));
  const pin = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.09, 16), new THREE.MeshBasicMaterial({ color: 0xffd43b }));
  pin.visible = false;
  s.scene.add(terre, pin);
  s.camera.position.copy(surSphere([12, 32], 3.1));
  let sel = -1;
  let mode = 'explorer';
  let zoneJeu = 'Monde';
  let q = null;
  let nuit = false;
  const faits = new Map();
  const dessiner = () => { peindre(x, 4096, 2048, { couleur: (p, i) => (faits.has(i) ? (faits.get(i) ? '#3ecf7f' : '#ff6b5e') : mode === 'explorer' ? (i === sel ? '#ffd43b' : couleurDe(p)) : zoneJeu !== 'Monde' && p.r !== zoneJeu ? '#3a4569' : '#b9c4f5') }); tex.needsUpdate = true; };
  const montrer = (i) => { const v = surSphere(pays[i].ll, 1); pin.position.copy(v).multiplyScalar(1.05); pin.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), v); pin.visible = true; s.aller(v.multiplyScalar(Math.max(1.9, Math.min(2.7, s.camera.position.length())))); };
  const corps = h('div', { class: 'pile-v' });
  const legende = h('div', { 'aria-live': 'polite' });
  const FR = pays.find((p) => p.c === 'FR');
  const dist = (a, b) => { const r = Math.PI / 180; return Math.round((Math.acos(Math.min(1, Math.sin(a[1] * r) * Math.sin(b[1] * r) + Math.cos(a[1] * r) * Math.cos(b[1] * r) * Math.cos((a[0] - b[0]) * r))) * 6371) / 10) * 10; };
  const rapport = (n) => n.toLocaleString('fr-FR', { maximumFractionDigits: 1 });
  function explorer(i = -1) {
    sel = i;
    dessiner();
    pin.visible = false;
    if (i >= 0) montrer(i);
    const p = pays[i];
    fill(legende, p ? [h('strong', {}, p.n), h('span', {}, p.cap ? `Capitale : ${p.cap}` : p.r)] : [h('strong', {}, 'Touche un pays'), h('span', {}, 'Fais tourner, zoome, clique')]);
    const ins = saisie({ list: 'st-pays', placeholder: 'Japon, Brésil…', autocomplete: 'off', onchange: (e) => { const n = sansAccent(e.target.value.trim()); const j = pays.findIndex((z) => sansAccent(z.n) === n); if (j >= 0) explorer(j); } });
    fill(corps, champ('Aller à un pays', ins), h('datalist', { id: 'st-pays' }, pays.filter((z) => z.u).map((z) => z.n).sort((a, b) => a.localeCompare(b, 'fr')).map((n) => h('option', { value: n }))),
      p ? bloc(p.n, fiche({ Capitale: p.cap, Région: p.r, Superficie: p.a ? `${p.a.toLocaleString('fr-FR')} km²` : '', 'Face à la France': p.a && p.c !== 'FR' ? (p.a > FR.a ? `${rapport(p.a / FR.a)} fois plus grand` : `${rapport(FR.a / p.a)} fois plus petit`) : '', Langues: p.l, Monnaie: p.m, 'Frontières avec': p.v ? `${p.v} pays` : 'aucun pays', 'Depuis Paris': p.c !== 'FR' ? `${dist([2.35, 48.85], p.ll).toLocaleString('fr-FR')} km environ` : '' }))
        : bloc('À toi', h('p', { class: 'discret' }, 'Touche n’importe quel pays : sa capitale, sa taille, ses langues et sa monnaie s’affichent.')),
      bloc('Voyager', puces(['FR', 'JP', 'BR', 'EG', 'AU', 'US', 'IN', 'ZA'].map((c) => { const j = pays.findIndex((z) => z.c === c); return [j, pays[j].n]; }), i, (j) => explorer(Number(j)), 'Voyager')),
      bascule('Jour et nuit en ce moment', nuit, (v) => { nuit = v; eclairer(); }));
  }
  function eclairer() {
    amb.intensity = nuit ? 0.35 : 2.6;
    soleil.intensity = nuit ? 3.4 : 0;
    const d = new Date();
    const j = (Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) - Date.UTC(d.getUTCFullYear(), 0, 0)) / 864e5;
    soleil.position.copy(surSphere([(12 - d.getUTCHours() - d.getUTCMinutes() / 60) * 15, -23.44 * Math.cos((2 * Math.PI * (j + 10)) / 365)], 20));
  }
  function jouer() {
    faits.clear();
    sel = -1;
    pin.visible = false;
    q = { l: melanger(pays.map((_, i) => i).filter((i) => pays[i].u && pays[i].a > (zoneJeu === 'Océanie' ? 900 : 9000) && (zoneJeu === 'Monde' || pays[i].r === zoneJeu))).slice(0, 10), n: 0, bons: 0, essais: 0 };
    dessiner();
    question();
  }
  function question(msg) {
    const fini = q.n >= q.l.length;
    if (fini && q.bons > (mem.v.record[zoneJeu] || 0)) { mem.v.record[zoneJeu] = q.bons; mem.ecrire(); }
    fill(legende, fini ? [h('strong', {}, `${q.bons} sur ${q.l.length}`), h('span', {}, q.bons === q.l.length ? 'Tour du monde parfait !' : 'Recommence pour battre ton score')] : [h('strong', {}, `Où est : ${pays[q.l[q.n]].n} ?`), h('span', {}, msg || `${q.n + 1} sur ${q.l.length}`)]);
    fill(corps, h('p', {}, 'Trouve dix pays sur le globe. Deux essais pour chacun.'),
      puces(['Monde', 'Europe', 'Afrique', 'Asie', 'Amériques', 'Océanie'].map((z) => [z, z]), zoneJeu, (v) => { zoneJeu = v; jouer(); const c = { Europe: [12, 50], Afrique: [20, 3], Asie: [90, 35], Amériques: [-80, 10], Océanie: [150, -20] }[v]; if (c) s.aller(surSphere(c, 2.6)); }, 'Continent'),
      h('div', { class: 'st-chiffres' }, chiffre(q.bons, 'trouvés'), chiffre(mem.v.record[zoneJeu] || 0, 'ton record')),
      h('div', { class: 'rang' }, fini ? null : btn('Passer', () => rater(), 'skip'), btn('Recommencer', jouer, 'reset', fini ? 'plein' : '')));
  }
  function rater() { const i = q.l[q.n]; faits.set(i, false); montrer(i); q.n += 1; q.essais = 0; dessiner(); question(`${pays[i].n} était là. Suivant !`); }
  s.toucher(() => [terre], (t) => {
    if (!t) return;
    const i = paysEn(t.uv.x, t.uv.y);
    if (i < 0) return;
    if (mode === 'explorer') { explorer(i); return; }
    if (q.n >= q.l.length) return;
    if (i === q.l[q.n]) { faits.set(i, true); q.bons += 1; q.n += 1; q.essais = 0; pin.visible = false; dessiner(); question('Bien joué !'); } else if (q.essais) rater(); else { q.essais = 1; question(`Non, ça c’est : ${pays[i].n}. Encore un essai.`); }
  });
  studio(zone, { scene: s.el, legende, cls: 'nuit', barre: [choix([['explorer', 'Explorer'], ['jeu', 'Me tester']], mode, (v) => { mode = v; if (v === 'jeu') jouer(); else { faits.clear(); explorer(); } }, 'Mode')], panneau: [corps] });
  explorer();
  eclairer();
  s.controles.autoRotate = !matchMedia('(prefers-reduced-motion: reduce)').matches;
}
