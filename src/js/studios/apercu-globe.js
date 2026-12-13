// Le globe de l'accueil : il tourne, on peut le saisir.
import { scene3d, halo, etoiles, THREE } from './socle3d.js';
import { textureTerre, surSphere } from './terre.js';

export default function apercu(zone) {
  const s = scene3d({ label: 'La Terre, qui tourne', distance: 2.75, haut: 1, tourne: 0.5, min: 2.75, max: 2.75, lumiere: false });
  s.camera.position.copy(surSphere([12, 24], 2.75));
  const tex = textureTerre({}, 4096);
  s.scene.add(new THREE.AmbientLight(0xffffff, 2.6), etoiles(1400, 120), halo(1.19, 0x6d8dff, 1.5), new THREE.Mesh(new THREE.SphereGeometry(1, 96, 64), new THREE.MeshLambertMaterial({ map: tex })));
  zone.append(s.el);
}
