

import * as THREE from 'three';
import { OrbitControls } from './vendor/three/OrbitControls.js';
import { loadRobot, robotMaterials } from './robot3d.js?v=2';
import { stage, keyLight, floor, loadPack, geometry, mesh, material, autoplay } from './scene3d.js?v=2';

(() => {
  const ox = document.getElementById('oodx'); if (!ox) return;
  const TARGET = [['o3d', '[data-v="1"]', 'View 1'], ['o3d', '[data-v="2"]', 'View 2'], ['o3d', '[data-v="3"]', 'View 3'],
    ['e3d', '[data-t="veg"]', 'Vegetable Collection'], ['e3d', '[data-t="dish"]', 'Empty Dishwasher']];
  function pick(k) {
    const [id, sel] = TARGET[k], panel = document.getElementById(id), chip = panel && panel.querySelector(sel);
    if (!chip) return null;
    if (!chip.classList.contains('on')) { for (const b of chip.parentElement.children) b.classList.toggle('on', b === chip); chip.click(); }
    return panel;
  }
  ox.addEventListener('click', (e) => { const b = e.target.closest('button[data-k]'); if (b && e.isTrusted) pick(+b.dataset.k); });
  const a = document.createElement('a'); a.className = 'oodx-3d'; a.textContent = 'See it in 3D ↓';
  ox.querySelector('.oodx-stage').after(a);
  const cur = () => +(ox.querySelector('button[data-k].on')?.dataset.k ?? 0);
  const sync = () => { const t = TARGET[cur()]; a.href = '#' + t[0]; a.setAttribute('aria-label', `See ${t[2]} in 3D`); };
  new MutationObserver(sync).observe(ox.querySelector('.oodx-pick'), { subtree: true, attributes: true, attributeFilter: ['class'] }); sync();
  a.addEventListener('click', (e) => { e.preventDefault(); pick(cur())?.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
})();

const host = document.getElementById('o3d-view');
if (host) {
  const EXPOSURE = 0.5;
  const D = 'figures/ood/vggt/', IMG = 'figures/ood/views_full/', V = '?v=24';
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.setClearColor(0xf4f4f6);
  host.prepend(renderer.domElement);
  const scene = new THREE.Scene(); stage(renderer, scene, EXPOSURE);
  const cam = new THREE.PerspectiveCamera(40, 1, 0.01, 50);
  const ctl = new OrbitControls(cam, renderer.domElement); ctl.enableDamping = true; ctl.enableZoom = false; ctl.maxPolarAngle = Math.PI * 0.6;
  const HOME = { p: new THREE.Vector3(1.75, 2.15, 2.35), t: new THREE.Vector3(0, 0.45, 0) };
  cam.position.copy(HOME.p); ctl.target.copy(HOME.t);

  const meta = await (await fetch(D + 'cams.json' + V)).json();
  if (meta.home) { HOME.p.fromArray(meta.home.p); HOME.t.fromArray(meta.home.t); cam.position.copy(HOME.p); ctl.target.copy(HOME.t); }

  const modelled = async (name) => scene.add(mesh(geometry(await loadPack(D, name, V)), meta[name].mats));
  await modelled('scene');

  const robotMat = robotMaterials();
  for (const p of (await loadRobot(D, V)).parts) { const m = new THREE.Mesh(p.geometry, robotMat); m.castShadow = m.receiveShadow = true; scene.add(m); }

  await modelled('drawer_m');
  const U = meta.metersPerUnit;
  keyLight(scene, { at: new THREE.Vector3(0, -0.4, 0), dir: [0.25, 1, 0.3], half: 1.7, depth: 8, intensity: 2.2, unit: 1 / U });
  floor(scene, { y: meta.floor.y, r0: 2.4, r1: 5, unit: U });

  const penGeo = geometry(await loadPack(D, 'pen_m', V)), penMats = meta.pen_m.mats.map((n) => material(n));
  const ghostMat = (color, opacity) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, toneMapped: false });
  const GHOST = { train: ghostMat(0x1d1e22, 0.3), trial: ghostMat(0x9655ff, 0.45) };
  const pens = Object.fromEntries(Object.entries(meta.pens).map(([k, p]) => {
    const m = new THREE.Mesh(penGeo, penMats); m.position.fromArray(p.c); m.rotation.y = Math.atan2(-p.d[2], p.d[0]); scene.add(m); return [k, m];
  }));
  function showPens(solid, faint) {
    for (const [k, m] of Object.entries(pens)) {
      const on = k === solid, gh = faint.includes(k); m.visible = on || gh;
      m.material = on ? penMats : GHOST[k === 'train' ? 'train' : 'trial']; m.castShadow = m.receiveShadow = on;
    }
    renderer.shadowMap.needsUpdate = true;
  }
  showPens('train', ['1', '2', '3']);

  const [, W] = meta.hw, CH = W * 400 / 640, S = 0.24;
  const INFO = {
    'train_side.jpg': { novel: false, label: 'Training camera' }, 'train_front.jpg': { novel: false, label: 'Training camera' },
    'v1_side.jpg': { novel: true, k: '1', label: 'View 1', from: 'train_side.jpg' },
    'v2_front.jpg': { novel: true, k: '2', label: 'View 2', from: 'train_front.jpg' },
    'v3_front.jpg': { novel: true, k: '3', label: 'View 3', from: 'train_front.jpg' },
  };
  const loader = new THREE.TextureLoader(), F = {};
  for (const c of meta.cams) {
    const info = INFO[c.file], R = c.R;
    const ax = (j) => new THREE.Vector3(R[0][j], R[1][j], R[2][j]), x = ax(0), y = ax(1), z = ax(2), p = new THREE.Vector3(...c.c);
    const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y.clone().negate(), z.clone().negate()));
    const corner = (u, v) => p.clone().addScaledVector(x, (u - c.cx) / c.fx * S).addScaledVector(y, (v - c.cy) / c.fy * S).addScaledVector(z, S);
    const fu = c.full || { u0: 0, u1: W, v0: c.cy - CH / 2, v1: c.cy + CH / 2 };
    const k = [corner(fu.u0, fu.v0), corner(fu.u1, fu.v0), corner(fu.u1, fu.v1), corner(fu.u0, fu.v1)];
    const color = info.novel ? 0x9655ff : 0x1d1e22, grp = new THREE.Group();
    const lp = []; for (const v of k) lp.push(p, v); for (let i = 0; i < 4; i++) lp.push(k[i], k[(i + 1) % 4]);
    const lines = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(lp), new THREE.LineBasicMaterial({ color, transparent: true, toneMapped: false }));
    const pg = new THREE.BufferGeometry().setFromPoints([k[3], k[2], k[1], k[0]]);
    pg.setIndex([0, 1, 2, 0, 2, 3]); pg.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2));
    const map = loader.load(IMG + (c.full ? c.full.file : c.file) + V); map.colorSpace = THREE.SRGBColorSpace;
    const pm = new THREE.MeshBasicMaterial({ map, side: THREE.DoubleSide, transparent: true, opacity: 0.95, toneMapped: false });
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.016, 16, 12), new THREE.MeshBasicMaterial({ color, transparent: true, toneMapped: false })); dot.position.copy(p);
    grp.add(lines, new THREE.Mesh(pg, pm), dot); scene.add(grp);
    F[c.file] = { grp, lines, pm, dot, p, q, c, info };
  }

  const tags = (meta.labels || []).map((l) => { const el = document.createElement('span'); el.className = 'o3d-tag'; el.textContent = l.t; host.append(el); return { el, p: new THREE.Vector3(...l.p) }; });
  const penTag = tags.find((t) => t.el.textContent === 'Pen');
  function pickPen(k) {
    showPens(k, k === 'train' ? ['1', '2', '3'] : ['train']);
    if (penTag) { penTag.el.textContent = k === 'train' ? 'Pen' : `Pen (trial ${k})`; penTag.p.set(meta.pens[k].c[0], 0.05, meta.pens[k].c[2]); }
  }
  const v3 = new THREE.Vector3();
  function placeTags() {
    const w = host.clientWidth, h = host.clientHeight;
    for (const t of tags) { v3.copy(t.p).project(cam); const on = v3.z < 1 && Math.abs(v3.x) < 1.1 && Math.abs(v3.y) < 1.1; t.el.style.opacity = on ? '' : 0; t.el.style.transform = `translate(${(v3.x + 1) / 2 * w}px, ${(1 - v3.y) / 2 * h}px) translate(-50%, -100%)`; }
  }
  function resize() { const r = host.getBoundingClientRect(); renderer.setSize(r.width, r.height, false); cam.aspect = r.width / r.height; cam.updateProjectionMatrix(); }
  new ResizeObserver(resize).observe(host); resize();

  const root = document.getElementById('o3d'), chips = [...root.querySelectorAll('[data-v]')], $ = (id) => document.getElementById(id);
  const NOVEL = Object.fromEntries(Object.entries(INFO).filter(([, i]) => i.novel).map(([f, i]) => [i.k, f]));
  let sel = 'all', anim = null;
  const ease = (t) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  function dim(keep) {
    for (const [f, o] of Object.entries(F)) {
      const on = !keep || keep.includes(f);
      o.lines.material.opacity = on ? 1 : 0.14; o.pm.opacity = on ? 0.95 : 0.1; o.dot.material.opacity = on ? 1 : 0.2;
    }
  }
  function tween(p, t, ms = 1100) { anim = { mode: 'orbit', p0: cam.position.clone(), t0: ctl.target.clone(), p, t, s: performance.now(), ms }; }
  function select(v) {
    sel = v; chips.forEach((b) => { const on = b.dataset.v === v; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
    root.classList.toggle('picked', v !== 'all'); $('o3d-fly').disabled = v === 'all';
    pickPen(v === 'all' ? 'train' : v);
    if (v === 'all') { dim(null); tween(HOME.p.clone(), HOME.t.clone()); return; }
    const nf = NOVEL[v], n = F[nf], t = F[n.info.from];
    dim([nf, n.info.from]);
    $('o3d-a').src = IMG + n.info.from + V; $('o3d-a-cap').textContent = t.info.label;
    $('o3d-b').src = IMG + nf + V; $('o3d-b-cap').textContent = n.info.label;
    const mid = n.p.clone().add(t.p).multiplyScalar(0.5), tgt = new THREE.Vector3(0, 0.12, 0), out = mid.clone().sub(tgt).setY(0).normalize();
    const sep = n.p.distanceTo(t.p);
    tween(mid.clone().addScaledVector(out, 0.8 + sep * 0.9).add(new THREE.Vector3(0, 0.55 + sep * 0.45, 0)), tgt.lerp(mid, 0.35));
  }

  function fly() {
    if (sel === 'all') return;
    const n = F[NOVEL[sel]], t = F[n.info.from], fov = (c) => 2 * Math.atan(((c.full ? c.full.v1 - c.full.v0 : CH) / 2) / c.fy) * 180 / Math.PI;
    for (const o of Object.values(F)) o.grp.visible = false;
    ctl.enabled = false; root.classList.add('flying');
    anim = { mode: 'fly', a: t, b: n, fa: fov(t.c), fb: fov(n.c), s: performance.now() + 600, ms: 2600 };
  }
  function land() { for (const o of Object.values(F)) o.grp.visible = true; ctl.enabled = true; root.classList.remove('flying'); cam.fov = 40; cam.updateProjectionMatrix(); }

  const chipOf = (v) => chips.find((b) => b.dataset.v === v), stopFly = () => { if (anim && anim.mode === 'fly') land(); };
  const ap = autoplay(root, [
    { chip: chipOf('all'), ms: 6500, run: () => { stopFly(); select('all'); ctl.autoRotate = true; } },
    ...['1', '2', '3'].map((v) => ({ chip: chipOf(v), ms: 8500, run: (at) => { ctl.autoRotate = false; stopFly(); select(v); at(1500, fly); } }))]);
  ap.onPause = () => { ctl.autoRotate = false; }; ctl.autoRotateSpeed = 1.2;
  ctl.addEventListener('start', () => ap.stop());
  chips.forEach((b) => b.addEventListener('click', () => { ap.stop(); stopFly(); select(b.dataset.v); }));
  const first = root.querySelector('[data-v].on')?.dataset.v; if (first && first !== 'all') { ap.stop(); select(first); }
  $('o3d-fly').addEventListener('click', () => { ap.stop(); fly(); });

  const pb = $('o3d-b').closest('figure'); pb.classList.add('pick'); pb.tabIndex = 0; pb.setAttribute('role', 'button'); pb.setAttribute('aria-label', 'Fly from the training camera to this view');
  const flyFromPhoto = () => { if (!$('o3d-fly').disabled) $('o3d-fly').click(); };
  pb.addEventListener('click', flyFromPhoto); pb.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); flyFromPhoto(); } });

  if (renderer.extensions.has('KHR_parallel_shader_compile')) renderer.compileAsync(scene, cam);
  let visible = false;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0.05 }).observe(host);
  function loop(now) {
    requestAnimationFrame(loop);
    if (!visible && !anim) return;
    if (anim && anim.mode === 'hold') { renderer.render(scene, cam); return; }
    if (anim && anim.mode === 'orbit') {
      const k = ease(Math.min(1, (now - anim.s) / anim.ms));
      cam.position.lerpVectors(anim.p0, anim.p, k); ctl.target.lerpVectors(anim.t0, anim.t, k); if (k >= 1) anim = null;
    }
    if (anim && anim.mode === 'fly') {
      const k = ease(Math.min(1, Math.max(0, (now - anim.s) / anim.ms)));
      cam.position.lerpVectors(anim.a.p, anim.b.p, k); cam.quaternion.slerpQuaternions(anim.a.q, anim.b.q, k);
      cam.fov = anim.fa + (anim.fb - anim.fa) * k; cam.updateProjectionMatrix();
      $('o3d-prog').style.width = k * 100 + '%';
      if (now - anim.s > anim.ms + 1200) { const v = sel; anim = null; land(); cam.position.copy(F[NOVEL[v]].p); ctl.target.set(0, 0.12, 0); select(v); }
      renderer.render(scene, cam); return;
    }
    ctl.update(); renderer.render(scene, cam); placeTags();
  }
  requestAnimationFrame(loop);

  function view(file) {
    const o = F[file]; anim = { mode: 'hold' }; for (const f of Object.values(F)) f.grp.visible = false; ctl.enabled = false;
    showPens(o.info.novel ? o.info.k : 'train', []);
    cam.position.copy(o.p); cam.quaternion.copy(o.q); cam.fov = 2 * Math.atan(((o.c.full ? o.c.full.v1 - o.c.full.v0 : CH) / 2) / o.c.fy) * 180 / Math.PI; cam.updateProjectionMatrix();
    renderer.render(scene, cam);
  }
  function look(px, py, pz, tx, ty, tz) { anim = { mode: 'hold' }; ctl.enabled = false; cam.fov = 40; cam.updateProjectionMatrix(); cam.position.set(px, py, pz); cam.lookAt(tx, ty, tz); }
  window.__o3d = Object.fromEntries(Object.entries({ select, fly, view, land, look }).map(([k, f]) => [k, (...a) => { ap.stop(); return f(...a); }]));
}
