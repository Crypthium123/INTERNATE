// La 3D : une scène qu'on tourne, qu'on zoome et qu'on touche.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { h, calme, boucle } from './socle.js';

export { THREE };
export function scene3d({ label, distance = 8, haut = 2, tourne = 0.5, min = 1.5, max = 40, lumiere = true, fov = 45 } = {}) {
  const el = h('canvas', { class: 'st-3d', role: 'img', tabindex: '0', 'aria-label': label });
  let rendu;
  try { rendu = new THREE.WebGLRenderer({ canvas: el, antialias: true, alpha: true }); } catch { throw new Error('La 3D n’est pas disponible sur cet appareil.'); }
  rendu.setPixelRatio(Math.min(2, devicePixelRatio || 1));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(fov, 1, 0.05, 800);
  camera.position.set(0, haut, distance);
  const c = new OrbitControls(camera, el);
  Object.assign(c, { enableDamping: true, enablePan: false, minDistance: min, maxDistance: max, autoRotate: !!tourne && !calme, autoRotateSpeed: tourne * 2 });
  c.addEventListener('start', () => { c.autoRotate = false; });
  // Tant qu'on n'a pas cliqué dans la scène, la molette fait défiler la page.
  let prise = false;
  el.addEventListener('wheel', (e) => { if (!prise && !e.ctrlKey && !document.fullscreenElement) e.stopImmediatePropagation(); }, { capture: true });
  el.addEventListener('pointerdown', () => { prise = true; });
  el.addEventListener('pointerleave', () => { prise = false; });
  el.style.touchAction = 'pan-y';
  el.addEventListener('keydown', (e) => {
    const k = { ArrowLeft: [-0.15, 0], ArrowRight: [0.15, 0], ArrowUp: [0, -0.12], ArrowDown: [0, 0.12] }[e.key];
    const z = { '+': 0.9, '-': 1.1 }[e.key];
    if (!k && !z) return;
    e.preventDefault();
    c.autoRotate = false;
    const s = new THREE.Spherical().setFromVector3(camera.position.clone().sub(c.target));
    if (k) { s.theta += k[0]; s.phi = Math.max(0.1, Math.min(3, s.phi + k[1])); } else s.radius = Math.max(min, Math.min(max, s.radius * z));
    camera.position.copy(c.target).add(new THREE.Vector3().setFromSpherical(s));
  });
  if (lumiere) {
    scene.add(new THREE.HemisphereLight(0xffffff, 0x444466, 1.6));
    const d = new THREE.DirectionalLight(0xffffff, 2.4);
    d.position.set(4, 6, 5);
    camera.add(d);
    scene.add(camera);
  }
  new ResizeObserver(() => { const W = el.clientWidth; const H = el.clientHeight; if (!W || !H) return; rendu.setSize(W, H, false); camera.aspect = W / H; camera.updateProjectionMatrix(); rendu.render(scene, camera); }).observe(el);
  const suites = [];
  let cible = null;
  boucle(el, (dt, t) => {
    for (const f of suites) f(dt, t);
    if (cible) { camera.position.lerp(cible, Math.min(1, dt * 5)); if (camera.position.distanceTo(cible) < 0.02) cible = null; }
    c.update(dt);
    rendu.render(scene, camera);
  });
  el.addEventListener('pointerdown', () => { cible = null; });
  const rayon = new THREE.Raycaster();
  const viser = (e, objets) => { const b = el.getBoundingClientRect(); rayon.setFromCamera(new THREE.Vector2(((e.clientX - b.left) / b.width) * 2 - 1, 1 - ((e.clientY - b.top) / b.height) * 2), camera); return rayon.intersectObjects(objets(), true)[0] || null; };
  return {
    el, scene, camera, controles: c,
    chaque: (f) => suites.push(f),
    aller: (v) => { if (calme) camera.position.copy(v); else cible = v.clone(); c.autoRotate = false; },
    /** toucher(() => objets, (impact) => …) */
    toucher(objets, fn) {
      let d = null;
      el.addEventListener('pointerdown', (e) => { d = [e.clientX, e.clientY]; });
      el.addEventListener('pointerup', (e) => { if (d && Math.hypot(e.clientX - d[0], e.clientY - d[1]) < 6) fn(viser(e, objets)); d = null; });
      el.addEventListener('pointermove', (e) => { if (!e.buttons && e.pointerType === 'mouse') el.style.cursor = viser(e, objets) ? 'pointer' : 'grab'; });
    },
    vider(g) { for (const o of [...g.children]) { g.remove(o); o.traverse((x) => { x.geometry?.dispose(); x.material?.map?.dispose(); x.material?.dispose?.(); }); } },
  };
}
export const boule = (r, coul, plus = {}) => new THREE.Mesh(new THREE.SphereGeometry(r, 40, 28), new THREE.MeshStandardMaterial({ color: coul, roughness: 0.35, ...plus }));
export function tige(a, b, r, coul) {
  const d = b.clone().sub(a);
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d.length(), 18), new THREE.MeshStandardMaterial({ color: coul, roughness: 0.4 }));
  m.position.copy(a).addScaledVector(d, 0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  return m;
}
export function texteCanvas(L, H, dessin) {
  const k = document.createElement('canvas');
  k.width = L;
  k.height = H;
  dessin(k.getContext('2d'), L, H);
  const t = new THREE.CanvasTexture(k);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
export function etiquette(txt, taille = 0.5, coul = '#fff') {
  const t = texteCanvas(512, 96, (x) => { x.font = '700 54px "Gabarito Variable", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 10; x.strokeStyle = 'rgba(8,8,14,.85)'; x.strokeText(txt, 256, 48); x.fillStyle = coul; x.fillText(txt, 256, 48); });
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true }));
  sp.scale.set(taille * 5.33, taille, 1);
  sp.renderOrder = 9;
  return sp;
}
export function etoiles(n = 1800, R = 220) {
  const p = new Float32Array(n * 3);
  const c = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const v = new THREE.Vector3().randomDirection().multiplyScalar(R * (0.7 + Math.random() * 0.3));
    p.set([v.x, v.y, v.z], i * 3);
    const l = 0.35 + Math.random() * 0.65;
    const k = Math.random();
    c.set([l * (k < 0.2 ? 1 : 0.9), l * 0.92, l * (k > 0.8 ? 1 : 0.88)], i * 3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  g.setAttribute('color', new THREE.BufferAttribute(c, 3));
  return new THREE.Points(g, new THREE.PointsMaterial({ size: 1.5, sizeAttenuation: false, vertexColors: true }));
}
export const halo = (r, coul, force = 1) => new THREE.Mesh(new THREE.SphereGeometry(r, 48, 32), new THREE.ShaderMaterial({
  side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  uniforms: { c: { value: new THREE.Color(coul) }, f: { value: force } },
  vertexShader: 'varying vec3 n; varying vec3 v; void main(){ n=normalize(normalMatrix*normal); vec4 p=modelViewMatrix*vec4(position,1.); v=normalize(p.xyz); gl_Position=projectionMatrix*p; }',
  fragmentShader: 'uniform vec3 c; uniform float f; varying vec3 n; varying vec3 v; void main(){ float k=pow(max(0.,dot(n,v)),3.2)*f; gl_FragColor=vec4(c,1.)*k; }',
}));
