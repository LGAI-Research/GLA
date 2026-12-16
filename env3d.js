

import * as THREE from 'three';
import { OrbitControls } from './vendor/three/OrbitControls.js';
import { loadRobot, robotMaterials, fk } from './robot3d.js?v=2';
import { stage, keyLight, floor, loadPack, geometry, material, autoplay } from './scene3d.js?v=2';

const host = document.getElementById('e3d-view');
if (host) {
  const EXPOSURE = 0.34;
  const D = 'figures/ood/env3d/', V = '?v=13', ACC = new THREE.Color(0x9655ff), INK = new THREE.Color(0x1d1e22);
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.setClearColor(0xf4f4f6);
  host.prepend(renderer.domElement);
  const scene = new THREE.Scene(); stage(renderer, scene, EXPOSURE);
  const cam = new THREE.PerspectiveCamera(38, 1, 0.01, 50);
  const ctl = new OrbitControls(cam, renderer.domElement); ctl.enableDamping = true; ctl.enableZoom = false; ctl.maxPolarAngle = Math.PI * 0.56;
  const HOME = { p: new THREE.Vector3(0.247, 2.365, 2.52), t: new THREE.Vector3(0.3, 1.0, 0) };
  cam.position.copy(HOME.p); ctl.target.copy(HOME.t);
  keyLight(scene, { at: new THREE.Vector3(0.35, 0.5, 0), dir: [0.3, 1, 0.25], half: 1.4, depth: 6, intensity: 2.2 });
  floor(scene, { x: 0.4, r0: 1.8, r1: 4.5 });

  const [robot, ...docs] = await Promise.all([loadRobot(D, V), ...['veg', 'dish'].map((n) => fetch(D + n + '.json' + V).then((r) => r.json()))]);
  const DOC = Object.fromEntries(docs.map((d) => [d.task, d])), JOINTS = robot.meta.joints, CAMLINK = robot.meta.cam;

  const base = new THREE.Group(); base.rotation.x = -Math.PI / 2; scene.add(base);
  const PART = { lift: ['lift_link', 'arm_base_link'], head: ['head_link1', 'head_link2', 'zed_camera_center'] };
  const MATS = { all: robotMaterials(), ...Object.fromEntries(Object.keys(PART).map((k) => [k, robotMaterials({ emissive: ACC, emissiveIntensity: 0 })])) };
  const links = robot.parts.map((p) => {
    const part = Object.keys(PART).find((k) => PART[k].includes(p.name));
    const m = new THREE.Mesh(p.geometry, MATS[part || 'all']); m.matrixAutoUpdate = false; m.castShadow = m.receiveShadow = true; base.add(m);
    return { name: p.name, m, part };
  });

  const tag = (text, cls = '') => { const el = document.createElement('span'); el.className = 'o3d-tag e3d-tag ' + cls; el.textContent = text; host.append(el); return el; };

  const loader = new THREE.TextureLoader(), N = DOC.veg.states.train.table.outline.length;
  const T = {};
  for (const [task, doc] of Object.entries(DOC)) {
    T[task] = {};
    for (const [st, s] of Object.entries(doc.states)) {
      const P = await loadPack(D, s.bin, V);
      const grp = new THREE.Group(); grp.visible = false; scene.add(grp);
      const objs = s.objects.map((o) => {
        const g = geometry(P, o.v0, o.nv, o.f0, o.nf); g.computeBoundingBox();
        const ctr = g.boundingBox.getCenter(new THREE.Vector3()); g.translate(-ctr.x, -ctr.y, -ctr.z);
        const mats = s.mats.map((n) => material(n, { transparent: true, emissive: ACC, emissiveIntensity: 0 }));

        if (o.key === 'dishwasher') s.mats.forEach((n, i) => { if (n === 'cream' || n === 'tub') mats[i].userData.see = n === 'cream' ? 0.22 : 0.3; });
        const mesh = new THREE.Mesh(g, mats); mesh.position.copy(ctr); mesh.castShadow = mesh.receiveShadow = true; grp.add(mesh);
        const el = o.label ? tag(o.label) : null;
        return { ...o, mesh, mats, el, tagP: new THREE.Vector3(...o.tag), home: ctr.clone(), tagOff: new THREE.Vector3(...o.tag).sub(ctr), tagNow: new THREE.Vector3(...o.tag) };
      });
      const ring = s.table.outline.map(([x, z]) => new THREE.Vector2(x, z));
      T[task][st] = { s, grp, objs, ring, y: s.table.y, t: s.table.thickness, q: s.joints, fix: new THREE.Quaternion(...s.cam.fix) };
    }
  }

  for (const ss of Object.values(T)) {
    const free = [...ss.train.objs];
    for (const b of ss.unseen.objs) {
      const id = b.label || b.key; let best = null, bd = Infinity;
      for (const a of free) if ((a.label || a.key) === id) { const d = a.home.distanceTo(b.home); if (d < bd) { bd = d; best = a; } }
      if (best) { free.splice(free.indexOf(best), 1); best.mate = b; b.mate = best; }
    }
  }

  const PROF = [[0.005, 0], [0.0015, -0.0015], [0, -0.005], [0, -1, 0.002], [0.004, -1, 0]];
  const K = PROF.length, NV = K * N + 2, tGeo = new THREE.BufferGeometry(), tPos = new Float32Array(NV * 3), tCol = new Float32Array(NV * 3), tIdx = [];
  const cTop = new THREE.Color(0xeeeff1), cEdge = new THREE.Color(0xc4c7cc);
  for (let r = 0; r < K; r++) for (let i = 0; i < N; i++) (r < 2 ? cTop : cEdge).toArray(tCol, (r * N + i) * 3);
  cTop.toArray(tCol, K * N * 3); cEdge.toArray(tCol, (K * N + 1) * 3);
  for (let i = 0; i < N; i++) {
    const j = (i + 1) % N; tIdx.push(K * N, i, j, K * N + 1, (K - 1) * N + j, (K - 1) * N + i);
    for (let r = 0; r < K - 1; r++) { const a = r * N, b = (r + 1) * N; tIdx.push(a + i, b + j, a + j, a + i, b + i, b + j); }
  }
  tGeo.setAttribute('position', new THREE.BufferAttribute(tPos, 3)); tGeo.setAttribute('color', new THREE.BufferAttribute(tCol, 3)); tGeo.setIndex(tIdx);
  const tMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, emissive: ACC, emissiveIntensity: 0 });
  const tMesh = new THREE.Mesh(tGeo, tMat); tMesh.castShadow = tMesh.receiveShadow = true; scene.add(tMesh);

  const ghostGeo = new THREE.BufferGeometry(), ghostPos = new Float32Array(N * 3); ghostGeo.setAttribute('position', new THREE.BufferAttribute(ghostPos, 3));
  const ghost = new THREE.LineLoop(ghostGeo, new THREE.LineDashedMaterial({ color: 0x1d1e22, dashSize: 0.03, gapSize: 0.02, transparent: true, opacity: 0, toneMapped: false })); scene.add(ghost);
  const tableTag = tag('Table'), tableTagP = new THREE.Vector3();
  function setTable(a, b, k) {
    const y = a.y + (b.y - a.y) * k, th = a.t + (b.t - a.t) * k; let far = -1e9, cx = 0, cz = 0;
    const X = [], Z = [];
    for (let i = 0; i < N; i++) { X.push(a.ring[i].x + (b.ring[i].x - a.ring[i].x) * k); Z.push(a.ring[i].y + (b.ring[i].y - a.ring[i].y) * k); cx += X[i] / N; cz += Z[i] / N; }
    for (let i = 0; i < N; i++) {
      const dx = cx - X[i], dz = cz - Z[i], dl = Math.hypot(dx, dz) || 1;
      for (let r = 0; r < K; r++) { const [ins, d, extra = 0] = PROF[r], dy = d === -1 ? -th + extra : d; tPos.set([X[i] + dx / dl * ins, y + dy, Z[i] + dz / dl * ins], (r * N + i) * 3); }
      if (X[i] > far) { far = X[i]; tableTagP.set(X[i] - 0.02, y + 0.02, Z[i]); }
    }
    tPos.set([cx, y, cz], K * N * 3); tPos.set([cx, y - th, cz], (K * N + 1) * 3);
    tGeo.attributes.position.needsUpdate = true; tGeo.computeVertexNormals(); tGeo.computeBoundingSphere();
  }
  function setGhost(st) { for (let i = 0; i < N; i++) ghostPos.set([st.ring[i].x, st.y + 0.002, st.ring[i].y], i * 3); ghostGeo.attributes.position.needsUpdate = true; ghostGeo.computeBoundingSphere(); ghost.computeLineDistances(); }

  const S = 0.2;
  function frustum(c) {
    const k = [[0, 0], [c.w, 0], [c.w, c.h], [0, c.h]].map(([u, v]) => new THREE.Vector3((u - c.cx) / c.fx * S, (v - c.cy) / c.fy * S, S));
    const lp = []; for (const v of k) lp.push(new THREE.Vector3(), v); for (let i = 0; i < 4; i++) lp.push(k[i], k[(i + 1) % 4]);
    return { k, lines: new THREE.BufferGeometry().setFromPoints(lp) };
  }
  const fr = new THREE.Group(); fr.matrixAutoUpdate = false; base.add(fr);
  const frMat = new THREE.LineBasicMaterial({ color: 0x1d1e22, toneMapped: false }); let frLines = null;
  const planes = {};
  function buildFrustum(task) {
    for (const p of Object.values(planes)) fr.remove(p); if (frLines) fr.remove(frLines);
    const f = frustum(T[task].train.s.cam); frLines = new THREE.LineSegments(f.lines, frMat); fr.add(frLines);
    for (const st of ['train', 'unseen']) {
      const g = new THREE.BufferGeometry().setFromPoints([f.k[0], f.k[1], f.k[2], f.k[3]]); g.setIndex([0, 2, 1, 0, 3, 2]);
      g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 1, 1, 1, 1, 0, 0, 0], 2));
      const map = loader.load(T[task][st].s.photo); map.colorSpace = THREE.SRGBColorSpace;
      planes[st] = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map, side: THREE.DoubleSide, transparent: true, opacity: 0.95, depthWrite: false, toneMapped: false })); fr.add(planes[st]);
    }
  }
  const dot = new THREE.Mesh(new THREE.SphereGeometry(0.014, 16, 12), new THREE.MeshBasicMaterial({ color: 0x1d1e22, toneMapped: false })); fr.add(dot);
  const ghostFr = new THREE.Group(); ghostFr.matrixAutoUpdate = false; base.add(ghostFr);
  const ghostFrMat = new THREE.LineBasicMaterial({ color: 0x1d1e22, transparent: true, opacity: 0, toneMapped: false });
  const camTag = tag('Head camera');

  const mkMat = new THREE.MeshBasicMaterial({ color: ACC, transparent: true, opacity: 0, depthWrite: false, toneMapped: false });
  const mkInk = new THREE.MeshBasicMaterial({ color: INK, transparent: true, opacity: 0, depthWrite: false, toneMapped: false });
  const liftMk = new THREE.Group(), headMk = new THREE.Group(); base.add(liftMk, headMk);
  const liftTag = tag('', 'e3d-mk'), headTag = tag('', 'e3d-mk'), liftTagP = new THREE.Vector3(), headTagP = new THREE.Vector3();
  const bar = (a, b, r, mat) => {
    const d = b.clone().sub(a), m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, Math.max(d.length(), 1e-4), 10), mat);
    m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); return m;
  };
  const cone = (at, dir, mat) => { const m = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.045, 16), mat); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize()); m.position.copy(at).addScaledVector(dir.clone().normalize(), -0.0225); return m; };
  const LIFT_AT = new THREE.Vector2(-0.3, -0.16);
  const pitchOf = (F) => { const e = F[CAMLINK].elements; return Math.atan2(e[10], Math.hypot(e[8], e[9])); };
  let mk = null;
  function buildMarkers(task) {
    liftMk.clear(); headMk.clear();
    const Ft = fk(JOINTS, T[task].train.q, {}), Fu = fk(JOINTS, T[task].unseen.q, {});
    const zt = Ft.arm_base_link.elements[14], zu = Fu.arm_base_link.elements[14], dl = (T[task].unseen.q.lift_joint - T[task].train.q.lift_joint) * 100;
    const [x, y] = [LIFT_AT.x, LIFT_AT.y], at = (z, dx = 0) => new THREE.Vector3(x + dx, y, z);
    liftMk.add(bar(at(zt, 0.08), at(zt, -0.08), 0.006, mkInk), bar(at(zu, 0.08), at(zu, -0.08), 0.006, mkMat));
    if (Math.abs(zu - zt) > 0.05) {
      const up = new THREE.Vector3(0, 0, Math.sign(zu - zt));
      liftMk.add(bar(at(zt), at(zu).addScaledVector(up, -0.04), 0.007, mkMat), cone(at(zu), up, mkMat));
    } else liftMk.add(bar(at(Math.min(zt, zu) - 0.04), at(Math.max(zt, zu) + 0.04), 0.005, mkMat));
    liftTagP.set(x, y, Math.max(zt, zu) + 0.06);
    liftTag.textContent = Math.abs(dl) < 1 ? 'Lift: same' : `Lift ${dl > 0 ? '+' : '−'}${Math.abs(dl).toFixed(0)} cm`;
    const pt = pitchOf(Ft), pu = pitchOf(Fu), dp = (pu - pt) * 180 / Math.PI, R = 0.26, n = 24;
    headTag.textContent = Math.abs(dp) < 1 ? 'Head: same tilt' : `Head ${Math.abs(dp).toFixed(0)}° ${dp > 0 ? 'up' : 'down'}`;

    const pts = []; for (let i = 0; i <= n; i++) { const a = pt + (pu - pt) * i / n; pts.push(new THREE.Vector3(Math.cos(a) * R, 0, Math.sin(a) * R)); }
    const ray = (a, mat) => bar(new THREE.Vector3(), new THREE.Vector3(Math.cos(a) * (R + 0.07), 0, Math.sin(a) * (R + 0.07)), 0.0045, mat);
    headMk.add(ray(pt, mkInk), ray(pu, mkMat));
    if (Math.abs(dp) >= 1) {
      headMk.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.0065, 8), mkMat));
      const tan = pts[n].clone().sub(pts[n - 1]); headMk.add(cone(pts[n].clone().addScaledVector(tan.normalize(), 0.02), tan, mkMat));
    }
    const mid = (pt + pu) / 2; mk = { headTagLocal: new THREE.Vector3(Math.cos(mid) * (R + 0.1), 0, Math.sin(mid) * (R + 0.1)), headSame: Math.abs(dp) < 1, liftSame: Math.abs(dl) < 1 };
    headMk.renderOrder = liftMk.renderOrder = 2;
  }

  const mvMat = new THREE.MeshBasicMaterial({ color: ACC, transparent: true, opacity: 0, depthTest: false, depthWrite: false, toneMapped: false });
  const mvInk = new THREE.MeshBasicMaterial({ color: INK, transparent: true, opacity: 0, depthTest: false, depthWrite: false, toneMapped: false });
  const moves = new THREE.Group(); scene.add(moves);
  function buildMoves(task) {
    moves.clear();
    for (const m of DOC[task].moved || []) {
      const a = new THREE.Vector3(...m.from), b = new THREE.Vector3(...m.to), d = b.clone().sub(a), L = d.length();
      const dot = new THREE.Mesh(new THREE.SphereGeometry(0.008, 12, 8), mvInk); dot.position.copy(a); moves.add(dot);
      if (L >= 0.04) moves.add(bar(a, b.clone().addScaledVector(d, -0.03 / L), 0.0035, mvMat), cone(b, d, mvMat));
    }
    moves.traverse((o) => (o.renderOrder = 3));
  }

  const root = document.getElementById('e3d'), $ = (id) => document.getElementById(id);
  let task = 'veg', from = 'train', to = 'train', k = 1, anim = null, hl = null, hold = false;
  const ease = (t) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const other = (st) => (st === 'train' ? 'unseen' : 'train');
  const F = {}, q = {}, _q = new THREE.Quaternion(), _r = new THREE.Matrix4();
  function camMatrix(Fm, fix, out) { return out.copy(Fm[CAMLINK]).multiply(_r.makeRotationFromQuaternion(fix)); }
  function pose() {
    const a = T[task][from], b = T[task][to], e = ease(k);
    for (const j in b.q) q[j] = a.q[j] + (b.q[j] - a.q[j]) * e;
    fk(JOINTS, q, F);
    for (const l of links) { l.m.matrix.copy(F[l.name]); l.m.matrixWorldNeedsUpdate = true; }
    camMatrix(F, _q.slerpQuaternions(a.fix, b.fix, e), fr.matrix); fr.matrixWorldNeedsUpdate = true;
    setTable(a, b, e);
    const toU = to === 'unseen' ? e : 1 - e;
    frMat.color.copy(INK).lerp(ACC, toU); dot.material.color.copy(frMat.color);

    planes.train.material.opacity = 0.95 * (1 - toU); planes.unseen.material.opacity = 0.95 * toU;
    planes.train.visible = toU < 0.999; planes.unseen.visible = toU > 0.001;
    const xf = Math.min(1, Math.max(0, (e - 0.25) / 0.5));
    for (const st of ['train', 'unseen']) {
      const g = T[task][st], isTo = st === to, w = from === to ? (isTo ? 1 : 0) : (isTo ? xf : 1 - xf);
      g.grp.visible = w > 0.001;
      for (const o of g.objs) {
        if (o.mate && from !== to) { const [p0, p1] = isTo ? [o.mate.home, o.home] : [o.home, o.mate.home]; o.mesh.position.lerpVectors(p0, p1, e); o.mesh.scale.setScalar(1); }
        else { o.mesh.position.copy(o.home); o.mesh.scale.setScalar(0.8 + 0.2 * w); }
        o.mesh.visible = w > 0.001;
        for (const m of o.mats) { const see = m.userData.see || 1; m.opacity = w * see; m.depthWrite = w > 0.6 && see === 1; m.emissiveIntensity = hl === o.key && w > 0.5 ? 0.45 : 0; }
        o.vis = w; o.tagNow.copy(o.mesh.position).add(o.tagOff);
      }
    }
    tMat.emissiveIntensity = hl === 'table' ? 0.3 : 0;
    for (const k of Object.keys(PART)) for (const m of MATS[k]) m.emissiveIntensity = k === hl ? 0.35 : 0;

    ghost.visible = false;

    const robHl = hl === 'lift' || hl === 'head';
    ghostFrMat.opacity = robHl ? 0.6 : 0; ghostFrMat.color.copy(to === 'train' ? ACC : INK);
    if (robHl) { const g = T[task][other(to)]; camMatrix(fk(JOINTS, g.q, {}), g.fix, ghostFr.matrix); ghostFr.matrixWorldNeedsUpdate = true; }
    dot.scale.setScalar(robHl ? 1.6 : 1);
    mk.lift = Math.max(mk.liftSame ? 0 : toU, hl === 'lift' ? 1 : 0); mk.head = Math.max(mk.headSame ? 0 : toU, hl === 'head' ? 1 : 0);
    const p = F.head_link1.elements; headMk.position.set(p[12], p[13] - 0.13, p[14]);
    mkMat.opacity = Math.max(mk.lift, mk.head); mkInk.opacity = 0.7 * mkMat.opacity;
    liftMk.visible = mk.lift > 0.01; headMk.visible = mk.head > 0.01;
    headTagP.copy(mk.headTagLocal).add(headMk.position);
    const mv = Math.max(toU > 0.5 ? 2 * toU - 1 : 0, hl === 'positions' ? 1 : 0);
    mvMat.opacity = 0.9 * mv; mvInk.opacity = 0.75 * mv; moves.visible = mv > 0.01;
    renderer.shadowMap.needsUpdate = true;
  }
  function setTask(t) {
    task = t; from = to; k = 1; anim = null; hl = null;
    for (const ss of Object.values(T)) for (const g of Object.values(ss)) { g.grp.visible = false; for (const o of g.objs) if (o.el) o.el.style.opacity = 0; }
    buildFrustum(t); buildMarkers(t); buildMoves(t);
    ghostFr.clear(); ghostFr.add(new THREE.LineSegments(frustum(T[t].train.s.cam).lines, ghostFrMat));
    const d = DOC[t];
    $('e3d-a').src = d.states.train.photo; $('e3d-b').src = d.states.unseen.photo;
    const list = $('e3d-list');
    if (list) {
      list.innerHTML = d.changes.map((c) => `<li tabindex="0" data-k="${c.key}">${c.text.replace(/^([^:]+):/, '<b>$1</b>')}</li>`).join('');
      for (const li of list.children) {
        li.addEventListener('mouseenter', () => highlight(li.dataset.k)); li.addEventListener('focus', () => highlight(li.dataset.k));
        li.addEventListener('mouseleave', () => highlight(null)); li.addEventListener('blur', () => highlight(null));
      }
    }
    chips.forEach((b) => { const on = b.dataset.t === t; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
    pose(); syncUI();
  }
  function setState(st, ms = 1600) {
    if (st === to && !anim) return;
    from = anim ? (ease(k) > 0.5 ? to : from) : to; to = st; k = 0; anim = { s: performance.now(), ms }; syncUI();
  }
  function highlight(key) { hl = key; for (const li of $('e3d-list')?.children || []) li.classList.toggle('on', li.dataset.k === key); pose(); }
  function syncUI() {
    segs.forEach((b) => { const on = b.dataset.s === to; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
    $('e3d-pa').classList.toggle('dim', to !== 'train'); $('e3d-pb').classList.toggle('dim', to !== 'unseen');
    root.classList.toggle('unseen', to === 'unseen');
  }
  const chips = [...root.querySelectorAll('[data-t]')], segs = [...root.querySelectorAll('[data-s]')];
  chips.forEach((b) => b.addEventListener('click', () => { ap.stop(); hold = false; ctl.enabled = true; setTask(b.dataset.t); }));
  segs.forEach((b) => b.addEventListener('click', () => { ap.stop(); hold = false; ctl.enabled = true; setState(b.dataset.s); }));

  [['e3d-pa', 'train'], ['e3d-pb', 'unseen']].forEach(([id, st]) => {
    const f = $(id), go = () => segs.find((b) => b.dataset.s === st).click();
    f.classList.add('pick'); f.tabIndex = 0; f.setAttribute('role', 'button'); f.setAttribute('aria-label', `Show the ${st === 'train' ? 'training' : 'unseen'} environment`);
    f.addEventListener('click', go); f.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); go(); } });
  });
  $('e3d-list')?.addEventListener('click', () => ap.stop());
  ctl.addEventListener('start', () => ap.stop());

  const v3 = new THREE.Vector3();
  function placeTag(el, p, on, local = false) {
    v3.copy(p); if (local) v3.applyMatrix4(base.matrixWorld);
    v3.project(cam); const w = host.clientWidth, h = host.clientHeight;
    const vis = on && v3.z < 1 && Math.abs(v3.x) < 1.05 && Math.abs(v3.y) < 1.05;
    el.style.opacity = vis ? Math.min(1, on) : 0; el.style.transform = `translate(${(v3.x + 1) / 2 * w}px, ${(1 - v3.y) / 2 * h}px) translate(-50%, -100%)`;
  }
  function placeTags() {
    for (const g of Object.values(T[task])) for (const o of g.objs) if (o.el) placeTag(o.el, o.tagNow, o.vis > 0.5 ? o.vis : 0);
    placeTag(tableTag, tableTagP, 1);
    v3.set(0, -0.06, 0).applyMatrix4(fr.matrixWorld); placeTag(camTag, v3.clone(), 1);
    placeTag(liftTag, liftTagP, mk.lift > 0.3 ? mk.lift : 0, true); placeTag(headTag, headTagP, mk.head > 0.3 ? mk.head : 0, true);
  }
  function resize() { const r = host.getBoundingClientRect(); renderer.setSize(r.width, r.height, false); cam.aspect = r.width / r.height; cam.updateProjectionMatrix(); }
  new ResizeObserver(resize).observe(host); resize();
  if (renderer.extensions.has('KHR_parallel_shader_compile')) renderer.compileAsync(scene, cam);
  const picked = root.querySelector('[data-t].on')?.dataset.t || 'veg';
  setTask(picked);

  const taskStep = (t) => ({ chip: chips.find((b) => b.dataset.t === t), ms: 3000 + 1600 + 3600, run: (at) => {
    set(t, 'train'); highlight(null);
    at(3000, () => setState('unseen'));
  } });
  const ap = autoplay(root, [taskStep('veg'), taskStep('dish')]);
  if (picked !== 'veg') ap.stop();
  const SWAY = HOME.p.clone().sub(HOME.t), _sw = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0); let swayT = 0, lastT = 0;

  let visible = false;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0.05 }).observe(host);
  function loop(now) {
    requestAnimationFrame(loop);
    const dt = Math.min(100, now - lastT); lastT = now;
    if (hold) return;
    if (!visible && !anim) return;
    if (anim) { k = Math.min(1, (now - anim.s) / anim.ms); if (k >= 1) { anim = null; from = to; } pose(); }
    if (ap.playing) { swayT += dt; cam.position.copy(ctl.target).add(_sw.copy(SWAY).applyAxisAngle(UP, 0.13 * Math.sin(swayT / 14000 * 2 * Math.PI))); }
    ctl.update(); scene.updateMatrixWorld(); renderer.render(scene, cam); placeTags();
  }
  requestAnimationFrame(loop);

  function set(t, st) { hold = false; ctl.enabled = true; if (t !== task) setTask(t); from = to = st; k = 1; anim = null; pose(); syncUI(); }
  function at(t, a, b, kk) { if (t !== task) setTask(t); from = a; to = b; k = kk; anim = null; pose(); syncUI(); scene.updateMatrixWorld(); renderer.render(scene, cam); placeTags(); }
  function camera(t, st) { set(t, st); scene.updateMatrixWorld(); return new THREE.Vector3().setFromMatrixPosition(fr.matrixWorld).toArray(); }
  function view(t, st) {
    set(t, st); hold = true; scene.updateMatrixWorld(); const c = T[t][st].s.cam, vc = new THREE.PerspectiveCamera(2 * Math.atan((c.h / 2) / c.fy) * 180 / Math.PI, c.w / c.h, 0.01, 50);
    fr.matrixWorld.decompose(vc.position, vc.quaternion, v3); vc.quaternion.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI));
    const head = links.filter((l) => /head|zed/.test(l.name));
    fr.visible = liftMk.visible = headMk.visible = ghost.visible = moves.visible = false; head.forEach((l) => (l.m.visible = false)); renderer.shadowMap.needsUpdate = true; const sz = renderer.getSize(new THREE.Vector2()), pr = renderer.getPixelRatio();
    renderer.setPixelRatio(1); renderer.setSize(c.w, c.h, false); renderer.render(scene, vc); const url = renderer.domElement.toDataURL('image/png');
    renderer.setPixelRatio(pr); renderer.setSize(sz.x, sz.y, false); fr.visible = true; head.forEach((l) => (l.m.visible = true)); hold = false; resize(); return url;
  }
  function look(px, py, pz, tx, ty, tz) { cam.position.set(px, py, pz); ctl.target.set(tx, ty, tz); ctl.update(); }
  window.__e3d = { ...Object.fromEntries(Object.entries({ set, at, view, highlight, look, camera }).map(([n, f]) => [n, (...a) => { ap.stop(); return f(...a); }])), state: () => ({ task, from, to, k }) };
}
