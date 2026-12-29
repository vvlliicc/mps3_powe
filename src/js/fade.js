// What is in the way: every mesh gets a thin cloud of points on its surface, so a whole engine bay can be checked in about a millisecond.
import { THREE } from './scene.js';

// points spread evenly over a mesh, in world units; s is the gap between them
export function cloud(m) {
  const g = m.geometry, pos = g.attributes.position, ix = g.index, n = ix ? ix.count : pos.count, v = new THREE.Vector3(), w = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) { v.fromBufferAttribute(pos, i).applyMatrix4(m.matrixWorld); w[i * 3] = v.x; w[i * 3 + 1] = v.y; w[i * 3 + 2] = v.z; }
  const at = i => (ix ? ix.getX(i) : i) * 3, area = new Float32Array(n / 3); let sum = 0;
  for (let t = 0; t < n / 3; t++) {
    const a = at(t * 3), b = at(t * 3 + 1), c = at(t * 3 + 2), ux = w[b] - w[a], uy = w[b + 1] - w[a + 1], uz = w[b + 2] - w[a + 2], vx = w[c] - w[a], vy = w[c + 1] - w[a + 1], vz = w[c + 2] - w[a + 2];
    sum += area[t] = Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx) / 2;
  }
  const N = Math.round(Math.min(480, Math.max(16, sum / .02))), p = new Float32Array(N * 3), step = sum / N; let t = -1, run = 0;
  for (let k = 0; k < N; k++) {
    while (run <= (k + .5) * step && t < n / 3 - 1) run += area[++t];
    let r = k * .7548777 % 1, q = k * .5698403 % 1; if (r + q > 1) { r = 1 - r; q = 1 - q; }
    const a = at(t * 3), b = at(t * 3 + 1), c = at(t * 3 + 2); for (let j = 0; j < 3; j++) p[k * 3 + j] = w[a + j] + r * (w[b + j] - w[a + j]) + q * (w[c + j] - w[a + j]);
  }
  return { p, n: N, s: Math.sqrt(step) };
}

const MAX = 90, tx = new Float32Array(MAX), ty = new Float32Array(MAX), tz = new Float32Array(MAX), all = new Uint8Array(MAX), one = new Int32Array(MAX), mat = new THREE.Matrix4();
let e, f, wide, nT = 0, lo = [0, 0], hi = [0, 0], stamp = 0, seen = 0;
export const facts = { near: 0, cover: 0 };

export function aim(camera) { e = mat.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse).elements; wide = camera.aspect; f = camera.projectionMatrix.elements[5]; nT = 0; seen = 0; }
// the part to keep in sight: the points of it that are on screen and on its near side
export function keep(clouds) {
  let total = 0, i = 0; for (const c of clouds) total += c.n; const gap = Math.max(1, total / MAX); nT = 0;
  for (const c of clouds) for (let k = 0; k < c.n; k++, i++) {
    if (nT >= MAX || i % gap >= 1) continue; const p = c.p, j = k * 3, x = p[j], y = p[j + 1], z = p[j + 2], w = e[3] * x + e[7] * y + e[11] * z + e[15]; if (w < .02) continue;
    const X = (e[0] * x + e[4] * y + e[8] * z + e[12]) / w * wide, Y = (e[1] * x + e[5] * y + e[9] * z + e[13]) / w; if (Math.abs(X) > wide || Math.abs(Y) > 1) continue;
    tx[nT] = X; ty[nT] = Y; tz[nT++] = w;
  }
  frameIt(); all.fill(0); for (const c of clouds) scan(c, c.s * 2.5 + .03);
  let n = 0; for (let k = 0; k < nT; k++) if (one[k] !== stamp) { tx[n] = tx[k]; ty[n] = ty[k]; tz[n++] = tz[k]; }
  nT = n; frameIt(); all.fill(0); seen = 0;
}
function frameIt() { lo[0] = lo[1] = 9; hi[0] = hi[1] = -9; for (let k = 0; k < nT; k++) { lo[0] = Math.min(lo[0], tx[k]); hi[0] = Math.max(hi[0], tx[k]); lo[1] = Math.min(lo[1], ty[k]); hi[1] = Math.max(hi[1], ty[k]); } stamp++; }
function scan(c, gap) {
  const p = c.p, s = c.s * .65 * f; let near = Infinity;
  for (let j = 0; j < c.n * 3; j += 3) {
    const x = p[j], y = p[j + 1], z = p[j + 2], w = e[3] * x + e[7] * y + e[11] * z + e[15]; if (w < .01) continue;
    const X = (e[0] * x + e[4] * y + e[8] * z + e[12]) / w * wide, Y = (e[1] * x + e[5] * y + e[9] * z + e[13]) / w, r = s / w;
    if (w < near && Math.abs(X) < wide + r && Math.abs(Y) < 1 + r) near = w;
    if (!nT || X < lo[0] - r || X > hi[0] + r || Y < lo[1] - r || Y > hi[1] + r) continue;
    for (let k = 0; k < nT; k++) if (one[k] !== stamp && w < tz[k] - gap && (X - tx[k]) ** 2 + (Y - ty[k]) ** 2 < r * r) one[k] = stamp;
  }
  return near;
}
// how close a part comes on screen, and how much of the kept part it covers
export function check(clouds) {
  stamp++; let near = Infinity, n = 0; for (const c of clouds) near = Math.min(near, scan(c, .04));
  for (let k = 0; k < nT; k++) if (one[k] === stamp) { n++; if (!all[k]) { all[k] = 1; seen++; } }
  facts.near = near; facts.cover = nT ? n / nT : 0;
}
export const covered = () => nT ? seen / nT : 0;
// depth of the nearest of these under a point on screen
export function depth(clouds, x, y, best) {
  for (const c of clouds) { const p = c.p, s = c.s * .75 * f;
    for (let j = 0; j < c.n * 3; j += 3) { const w = e[3] * p[j] + e[7] * p[j + 1] + e[11] * p[j + 2] + e[15]; if (w < .02 || w >= best) continue;
      const X = (e[0] * p[j] + e[4] * p[j + 1] + e[8] * p[j + 2] + e[12]) / w * wide - x * wide, Y = (e[1] * p[j] + e[5] * p[j + 1] + e[9] * p[j + 2] + e[13]) / w - y; if (X * X + Y * Y < (s / w) ** 2) best = w; } }
  return best;
}

// one material for everything faint, fainter still in front of the selected part (`mid` away): clear faces, thin edges, no textures. It is drawn front to back and writes depth, so only the nearest faint surface shows
export function glass() {
  const m = new THREE.ShaderMaterial({ uniforms: { k: { value: 1 }, ink: { value: new THREE.Color(1, 1, 1) }, face: { value: .05 }, edge: { value: .5 }, mid: { value: 0 } }, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
    vertexShader: 'varying vec3 n,v;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-p.xyz;gl_Position=projectionMatrix*p;}',
    fragmentShader: 'uniform float k,face,edge,mid;uniform vec3 ink;varying vec3 n,v;void main(){float r=1.-abs(dot(normalize(n),normalize(v)));gl_FragColor=vec4(ink,mix(.55,(face+edge*r*r*r)*(mid>0.?mix(.22,1.,smoothstep(.6,1.05,v.z/mid)):1.),k));}' });
  m.tell = function () { m.uniforms.k.value = this.userData.k; m.uniformsNeedUpdate = true; };
  return m;
}
