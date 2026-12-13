// La Terre dessinée : pays cliquables sur une texture.
import pays from '../../data/geo/globe.json';
import { THREE, texteCanvas } from './socle3d.js';

export { pays };
const formes = pays.map((p) => new Path2D(p.d));
const COUL = { Afrique: '#ffb35c', Europe: '#8fa8ff', Asie: '#ff8f84', Amériques: '#5fdd98', Océanie: '#d3a4ff', Antarctique: '#f2f5fa' };
export const couleurDe = (p) => COUL[p.r] || '#c9c9d2';
export function peindre(x, L, H, { couleur = couleurDe, mer = '#16306b', bord = 'rgba(10,14,32,.6)' } = {}) {
  x.setTransform(L / 3600, 0, 0, H / 1800, 0, 0);
  const g = x.createLinearGradient(0, 0, 0, 1800);
  g.addColorStop(0, '#0f2350');
  g.addColorStop(0.5, mer);
  g.addColorStop(1, '#0f2350');
  x.fillStyle = g;
  x.fillRect(0, 0, 3600, 1800);
  x.strokeStyle = 'rgba(255,255,255,.07)';
  x.lineWidth = 1.5;
  for (let i = 0; i <= 3600; i += 150) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 1800); x.stroke(); }
  for (let i = 0; i <= 1800; i += 150) { x.beginPath(); x.moveTo(0, i); x.lineTo(3600, i); x.stroke(); }
  x.lineWidth = 1.6;
  x.strokeStyle = bord;
  x.lineJoin = 'round';
  formes.forEach((f, i) => { x.fillStyle = couleur(pays[i], i); x.fill(f); x.stroke(f); });
  x.setTransform(1, 0, 0, 1, 0, 0);
}
export const textureTerre = (o, L = 4096) => texteCanvas(L, L / 2, (x, w, hh) => peindre(x, w, hh, o));
const test = document.createElement('canvas').getContext('2d');
/** Le pays sous une coordonnée de texture (u, v). */
export function paysEn(u, v) {
  const x = u * 3600;
  const y = (1 - v) * 1800;
  for (const [a, b] of [[0, 0], [5, 0], [-5, 0], [0, 5], [0, -5]]) { const i = formes.findLastIndex((f) => test.isPointInPath(f, x + a, y + b)); if (i >= 0) return i; }
  return -1;
}
/** Longitude, latitude → point de la sphère de rayon r. */
export function surSphere([lon, lat], r) {
  const a = ((90 - lat) * Math.PI) / 180;
  const b = ((lon + 180) * Math.PI) / 180;
  return new THREE.Vector3(-r * Math.sin(a) * Math.cos(b), r * Math.cos(a), r * Math.sin(a) * Math.sin(b));
}
