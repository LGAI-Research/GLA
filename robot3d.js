

import * as THREE from 'three';

const SURF = [
  [[], { roughness: 0.42, metalness: 0.15 }],
  [['232,233,235'], { roughness: 0.24, metalness: 0 }],
  [['198,200,204'], { roughness: 0.3, metalness: 1 }],
  [['120,124,130'], { roughness: 0.38, metalness: 0.85 }],
  [['110,196,232'], { roughness: 0.3, metalness: 0, emissive: 0x6ec4e8, emissiveIntensity: 0.9 }],
  [['58,60,65'], { roughness: 0.5, metalness: 0.1 }],
  [['40,41,45'], { roughness: 0.78, metalness: 0 }]];
const SURF_OF = Object.fromEntries(SURF.flatMap(([cols], i) => cols.map((c) => [c, i])));
export const robotMaterials = (extra = {}) => SURF.map(([, p]) => new THREE.MeshStandardMaterial({ vertexColors: true, ...p, ...extra }));

export async function loadRobot(dir, V) {
  const get = (f) => fetch(dir + f + V).then((r) => r.arrayBuffer());
  const [meta, v, n, c, f] = await Promise.all([fetch(dir + 'robot.json' + V).then((r) => r.json()), get('robot_v.bin'), get('robot_n.bin'), get('robot_c.bin'), get('robot_f.bin')]);
  const Q = new Uint16Array(v), N = new Int8Array(n), C = new Uint8Array(c), F = new Uint16Array(f);
  const parts = meta.links.map((l) => {
    const pos = new Float32Array(l.nv * 3), col = new Float32Array(l.nv * 3);
    for (let i = 0; i < l.nv * 3; i++) {
      const a = i % 3; pos[i] = l.lo[a] + (Q[l.v0 * 3 + i] / 65535) * (l.hi[a] - l.lo[a]); col[i] = Math.pow(C[l.v0 * 3 + i] / 255, 2.2);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(N.slice(l.v0 * 3, (l.v0 + l.nv) * 3), 3, true));
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));

    const idx = F.subarray(l.f0 * 3, (l.f0 + l.nf) * 3), surf = new Uint8Array(l.nf), count = new Array(SURF.length).fill(0);
    for (let i = 0; i < l.nf; i++) { const k = (l.v0 + idx[i * 3]) * 3; surf[i] = SURF_OF[`${C[k]},${C[k + 1]},${C[k + 2]}`] || 0; count[surf[i]]++; }
    const start = [], out = new Uint16Array(l.nf * 3); let s = 0;
    for (let k = 0; k < SURF.length; k++) { start.push(s); if (count[k]) g.addGroup(s * 3, count[k] * 3, k); s += count[k]; }
    for (let i = 0; i < l.nf; i++) { const o = start[surf[i]]++ * 3; out[o] = idx[i * 3]; out[o + 1] = idx[i * 3 + 1]; out[o + 2] = idx[i * 3 + 2]; }
    g.setIndex(new THREE.BufferAttribute(out, 1));
    return { name: l.name, geometry: g };
  });
  return { meta, parts };
}

const _m = new THREE.Matrix4(), _ax = new THREE.Vector3();
export function fk(joints, q, out = {}) {
  for (const j of joints) {
    const P = out[j.parent] || (out[j.parent] = new THREE.Matrix4());
    const T = (out[j.child] || (out[j.child] = new THREE.Matrix4())).multiplyMatrices(P, _m.fromArray(j.origin));
    if (j.type === 'fixed') continue;
    const v = j.mimic ? (q[j.mimic.joint] || 0) * j.mimic.k + j.mimic.o : q[j.name] || 0;
    if (j.type === 'prismatic') T.multiply(_m.makeTranslation(j.axis[0] * v, j.axis[1] * v, j.axis[2] * v));
    else T.multiply(_m.makeRotationAxis(_ax.fromArray(j.axis).normalize(), v));
  }
  return out;
}
