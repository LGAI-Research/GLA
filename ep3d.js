

import * as THREE from 'three';
import { OrbitControls } from './vendor/three/OrbitControls.js';

const host = document.getElementById('ep-3d');
const VER = '20261119b';
async function init() {
  const T = (window.EP3D_T = { start: performance.now() });
  const BASE = 'videos/agentic/akita/scene/';
  const Q = `?v=${VER}`;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.88;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  host.append(renderer.domElement); T.renderer = performance.now();
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(34, 1, 0.02, 30); cam.up.set(0, 0, 1);
  const HOME = { pos: new THREE.Vector3(1.55, -1.0, 1.98), tgt: new THREE.Vector3(-0.22, 0.0, 0.98) };
  cam.position.copy(HOME.pos);
  const ctl = new OrbitControls(cam, renderer.domElement);
  ctl.target.copy(HOME.tgt); ctl.enableDamping = true; ctl.dampingFactor = 0.08; ctl.minDistance = 0.35; ctl.maxDistance = 5; ctl.update();
  ctl.addEventListener('start', () => host.classList.add('moved'));
  renderer.domElement.addEventListener('dblclick', () => { cam.position.copy(HOME.pos); ctl.target.copy(HOME.tgt); host.classList.remove('moved'); });

  const hemi = new THREE.HemisphereLight(0xffffff, 0xbdb6aa, 1.05); hemi.position.set(0, 0, 1); scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xffffff, 1.7); sun.position.set(0.9, -0.7, 2.8); sun.target.position.set(-0.1, 0, 0.9);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.01;
  Object.assign(sun.shadow.camera, { left: -1.1, right: 1.1, top: 1.1, bottom: -1.1, near: 0.5, far: 5 });
  scene.add(sun, sun.target);
  const fill = new THREE.DirectionalLight(0xffffff, 0.45); fill.position.set(-1.2, 1.0, 1.6); scene.add(fill);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), new THREE.ShadowMaterial({ opacity: 0.12 })); floor.receiveShadow = true; scene.add(floor);

  const [meta, bin] = await Promise.all([fetch(`${BASE}scene.json${Q}`).then((r) => r.json()), fetch(`${BASE}scene.bin${Q}`).then((r) => r.arrayBuffer())]);
  T.fetched = performance.now();
  const texLoader = new THREE.TextureLoader(); const texCache = {};
  const tex = (n) => texCache[n] ??= (() => { const t = texLoader.load(BASE + n + Q); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); return t; })();
  const geoCache = {};
  function meshGeo(id) {
    if (geoCache[id]) return geoCache[id];
    const r = meta.meshes[id], g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(bin, r.pos, r.n * 3), 3));
    g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(bin, r.nrm, r.n * 3), 3, true));
    if (r.uv !== undefined) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(bin, r.uv, r.n * 2), 2));
    g.setIndex(new THREE.BufferAttribute(r.i32 ? new Uint32Array(bin, r.idx, r.ni) : new Uint16Array(bin, r.idx, r.ni), 1));
    return (geoCache[id] = g);
  }
  const bodies = meta.bodies.map(() => { const g = new THREE.Group(); scene.add(g); return g; });
  for (const e of meta.geoms) {
    let geo;
    if (e.type === 7) geo = meshGeo(e.mesh);
    else if (e.type === 6) geo = new THREE.BoxGeometry(2 * e.size[0], 2 * e.size[1], 2 * e.size[2]);
    else if (e.type === 5) geo = new THREE.CylinderGeometry(e.size[0], e.size[0], 2 * e.size[1], 40).rotateX(Math.PI / 2);
    else if (e.type === 2) geo = new THREE.SphereGeometry(e.size[0], 24, 16);
    else continue;
    const [r, g, b, a] = e.rgba;
    const mat = new THREE.MeshStandardMaterial({ color: new THREE.Color().setRGB(r, g, b, THREE.SRGBColorSpace), roughness: 0.62, metalness: 0.0, transparent: a < 1, opacity: a });
    if (e.tex) { mat.map = tex(e.tex); if (e.type !== 7) { mat.map = mat.map.clone(); mat.map.needsUpdate = true; mat.map.repeat.set(e.rep[0], e.rep[1]); } }
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(...e.pos); mesh.quaternion.set(e.quat[1], e.quat[2], e.quat[3], e.quat[0]);
    mesh.castShadow = true; mesh.receiveShadow = true;
    bodies[e.body].add(mesh);
  }
  for (const [b, p] of Object.entries(meta.static)) { bodies[b].position.set(p[0], p[1], p[2]); bodies[b].quaternion.set(p[4], p[5], p[6], p[3]); }
  T.built = performance.now();
  const A = new Float32Array(bin, meta.anim, meta.nframes * meta.moving.length * 7), NM = meta.moving.length;

  function frustum(c, depth, color) {
    const h = depth * Math.tan((c.fovy * Math.PI) / 360), pts = [[h, h], [-h, h], [-h, -h], [h, -h]].map(([x, y]) => new THREE.Vector3(x, y, -depth));
    const v = []; for (const p of pts) v.push(new THREE.Vector3(), p); for (let i = 0; i < 4; i++) v.push(pts[i], pts[(i + 1) % 4]);
    const l = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(v), new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.75 }));
    l.position.set(...c.pos); l.quaternion.set(c.quat[1], c.quat[2], c.quat[3], c.quat[0]); bodies[c.body].add(l); return l;
  }
  frustum(meta.cams.agentview, 0.16, 0x6b6e76);
  if (meta.cams.robot0_eye_in_hand) frustum(meta.cams.robot0_eye_in_hand, 0.07, 0x3fae8a);
  const bi = (n) => meta.bodies.indexOf(n);
  const LBL = [['target bowl', bi('akita_black_bowl_2_main'), 0.075], ['plate', bi('plate_1_main'), 0.04], ['agentview camera', 0, null]].map(([t, b, dz]) => {
    const e = document.createElement('span'); e.className = 'ep3d-lbl ' + (dz === null ? 'cam' : 'obs'); e.textContent = t; e.hidden = true; host.append(e); return { e, b, dz, t };
  });
  let showTargets = false;
  const qa = new THREE.Quaternion(), qb = new THREE.Quaternion();
  function frame(f) {
    f = Math.max(0, Math.min(meta.nframes - 1, f)); const i = Math.min(meta.nframes - 2, Math.floor(f)), u = f - i;
    for (let k = 0; k < NM; k++) {
      const o0 = (i * NM + k) * 7, o1 = ((i + 1) * NM + k) * 7, g = bodies[meta.moving[k]];
      g.position.set(A[o0] + (A[o1] - A[o0]) * u, A[o0 + 1] + (A[o1 + 1] - A[o0 + 1]) * u, A[o0 + 2] + (A[o1 + 2] - A[o0 + 2]) * u);
      qa.set(A[o0 + 4], A[o0 + 5], A[o0 + 6], A[o0 + 3]); qb.set(A[o1 + 4], A[o1 + 5], A[o1 + 6], A[o1 + 3]); g.quaternion.slerpQuaternions(qa, qb, u);
    }
  }
  function size() { const r = host.getBoundingClientRect(); renderer.setSize(r.width, r.height, false); cam.aspect = r.width / Math.max(1, r.height); cam.updateProjectionMatrix(); }
  new ResizeObserver(size).observe(host); size();
  let visible = false; new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0.05 }).observe(host);
  const v3 = new THREE.Vector3(), agentPos = new THREE.Vector3(...meta.cams.agentview.pos).add(new THREE.Vector3(0, 0, 0.05));
  (function loop() {
    requestAnimationFrame(loop); if (!visible) return;
    ctl.update(); renderer.render(scene, cam); if (!T.firstFrame) T.firstFrame = performance.now();
    const r = host.getBoundingClientRect();
    for (const L of LBL) {
      const on = L.dz === null || showTargets; if (!on) { L.e.hidden = true; continue; }
      if (L.dz === null) v3.copy(agentPos); else v3.copy(bodies[L.b].position).add(new THREE.Vector3(0, 0, L.dz));
      v3.project(cam); const ok = v3.z < 1 && Math.abs(v3.x) < 1.02 && Math.abs(v3.y) < 1.02; L.e.hidden = !ok;
      if (ok) L.e.style.transform = `translate(${((v3.x + 1) / 2 * r.width).toFixed(1)}px, ${((1 - v3.y) / 2 * r.height).toFixed(1)}px) translate(-50%, -120%)`;
    }
  })();
  window.EP3D = { frame, labels: (on) => { showTargets = on; }, cam, ctl, scene, renderer };
  frame(window.EP3D_INIT ?? 0); if (window.EP3D_LABELS) showTargets = true;
  host.classList.add('ready');
}
if (host) {
  const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); init(); } }, { rootMargin: '1500px 0px' });
  io.observe(host);
}
