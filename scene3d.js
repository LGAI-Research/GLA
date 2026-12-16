

import * as THREE from 'three';
import { RoomEnvironment } from './vendor/three/RoomEnvironment.js';

const TEX = 'figures/ood/tex/', TV = '?v=1';

const DETAIL = 0.79;
export const MAT = {
  paint: { roughness: 0.6 },
  laminate: { roughness: 0.5, map: 'laminate.jpg', tile: 0.28, detail: true },
  leg: { roughness: 0.42, metalness: 0.6 },
  alu: { roughness: 0.34, metalness: 1 },
  cap: { roughness: 0.55 },
  plastic: { roughness: 0.38 },
  pen: { roughness: 0.28 }, ink: { roughness: 0.35 }, cable: { roughness: 0.55 },
  produce: { roughness: 0.38 }, stem: { roughness: 0.7 },
  mesh: { roughness: 0.5, alphaMap: 'mesh.png', tile: 0.03, side: THREE.DoubleSide, alphaToCoverage: true },
  basket: { roughness: 0.5 },
  wicker: { roughness: 0.82, map: 'wicker.jpg', tile: 0.06, detail: true },
  liner: { roughness: 0.92, map: 'liner.jpg', tile: 1 },
  cream: { roughness: 0.32 },
  frame: { roughness: 0.5 },
  tub: { roughness: 0.3, metalness: 1 },
  steel: { roughness: 0.18, metalness: 1, map: 'door.jpg', tile: 1 },
  chrome: { roughness: 0.25, metalness: 1 },
  rubber: { roughness: 0.85 },
  ceramic: { roughness: 0.18 }, ceramic_dark: { roughness: 0.28 },
};
const texCache = {};
function tex(name, tile, srgb) {
  const k = name + tile; if (texCache[k]) return texCache[k];
  const t = new THREE.TextureLoader().load(TEX + name + TV); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / tile, 1 / tile);
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = 4; return (texCache[k] = t);
}

export function material(name, extra = {}) {
  const { map, alphaMap, tile = 1, detail, ...p } = MAT[name] || MAT.paint;
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, ...p, ...extra });
  if (detail) m.color.setScalar(1 / DETAIL);
  if (map) m.map = tex(map, tile, true);
  if (alphaMap) m.alphaMap = tex(alphaMap, tile, false);
  return m;
}

export function stage(renderer, scene, exposure = 1) {
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = exposure;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(renderer), 0.04).texture; pm.dispose();
}

export function keyLight(scene, { at, dir, half, depth, intensity = 2, size = 2048, unit = 1 }) {
  const l = new THREE.DirectionalLight(0xffffff, intensity), d = new THREE.Vector3(...dir).normalize();
  l.position.copy(at).addScaledVector(d, depth / 2); l.target.position.copy(at);
  l.castShadow = true; l.shadow.mapSize.set(size, size); l.shadow.bias = -0.0004; l.shadow.normalBias = 0.012 * unit; l.shadow.radius = 3;
  Object.assign(l.shadow.camera, { left: -half, right: half, top: half, bottom: -half, near: 0.01, far: depth }); l.shadow.camera.updateProjectionMatrix();
  scene.add(l, l.target); return l;
}

export function floor(scene, { x = 0, y = 0, z = 0, r0, r1, unit = 1, color = 0x4e4f53 }) {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), gr = g.createRadialGradient(128, 128, 128 * r0 / r1, 128, 128, 128);
  gr.addColorStop(0, '#fff'); gr.addColorStop(1, '#000'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  const alpha = new THREE.CanvasTexture(c);
  const map = tex('carpet.jpg', 0.9 / unit / (2 * r1), true);
  const m = new THREE.MeshStandardMaterial({ color, map, alphaMap: alpha, transparent: true, roughness: 0.95 }); m.color.multiplyScalar(1 / DETAIL);
  const f = new THREE.Mesh(new THREE.CircleGeometry(r1, 64), m); f.rotation.x = -Math.PI / 2; f.position.set(x, y, z); f.receiveShadow = true; f.renderOrder = -1;
  scene.add(f); return f;
}

export async function loadPack(dir, stem, V) {
  const get = (k, T) => fetch(`${dir}${stem}_${k}.bin${V}`).then((r) => r.arrayBuffer()).then((b) => new T(b));
  const [v, n, c, t, f, m] = await Promise.all([get('v', Float32Array), get('n', Int8Array), get('c', Uint8Array), get('t', Float32Array), get('f', Uint32Array), get('m', Uint8Array)]);
  return { v, n, c, t, f, m };
}

export function geometry(P, v0 = 0, nv = P.v.length / 3, f0 = 0, nf = P.f.length / 3) {
  const g = new THREE.BufferGeometry(), col = new Float32Array(nv * 3);
  for (let i = 0; i < nv * 3; i++) col[i] = Math.pow(P.c[v0 * 3 + i] / 255, 2.2);
  g.setAttribute('position', new THREE.BufferAttribute(P.v.slice(v0 * 3, (v0 + nv) * 3), 3));
  g.setAttribute('normal', new THREE.BufferAttribute(P.n.slice(v0 * 3, (v0 + nv) * 3), 3, true));
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.setAttribute('uv', new THREE.BufferAttribute(P.t.slice(v0 * 2, (v0 + nv) * 2), 2));
  const idx = P.f.slice(f0 * 3, (f0 + nf) * 3); for (let i = 0; i < idx.length; i++) idx[i] -= v0;
  g.setIndex(new THREE.BufferAttribute(idx, 1));
  for (let i = 0, s = 0; i <= nf; i++) if (i === nf || P.m[f0 + i] !== P.m[f0 + s]) { g.addGroup(s * 3, (i - s) * 3, P.m[f0 + s]); s = i; }
  return g;
}

export function mesh(g, names, extra) {
  const m = new THREE.Mesh(g, names.map((n) => material(n, extra))); m.castShadow = m.receiveShadow = true; return m;
}

export function autoplay(root, steps) {
  let i = 0, on = !matchMedia('(prefers-reduced-motion: reduce)').matches, hover = false, visible = false, timers = [];
  const clear = () => { timers.forEach(clearTimeout); timers = []; for (const s of steps) s.chip.classList.remove('run'); };
  const ap = {
    get playing() { return on && !hover && visible; },
    stop() { if (!on) return; on = false; clear(); ap.onPause?.(); },
  };
  function play() {
    clear(); if (!ap.playing) { ap.onPause?.(); return; }
    const s = steps[i], at = (ms, fn) => timers.push(setTimeout(fn, ms));
    s.chip.style.setProperty('--run', s.ms + 'ms'); void s.chip.offsetWidth; s.chip.classList.add('run');
    s.run(at); at(s.ms, () => { i = (i + 1) % steps.length; play(); });
  }
  root.addEventListener('pointerenter', () => { hover = true; play(); });
  root.addEventListener('pointerleave', () => { hover = false; play(); });
  new IntersectionObserver(([e]) => { if (e.isIntersecting !== visible) { visible = e.isIntersecting; play(); } }, { threshold: 0.3 }).observe(root);
  return ap;
}
