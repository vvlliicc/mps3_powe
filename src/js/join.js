// Draws the car with a few dozen calls instead of one for each of its meshes. Meshes whose materials differ only in a few values share a big
// buffer, and each vertex knows its row in a table with the place and the look of its mesh. What gets drawn is a list of ranges in that buffer, so parts come and go for free.
// Only a mesh that wears its own material (`base`) is drawn from here. Lit, faint and see-through ones draw themselves, as every mesh does until it is taken in.
// Taps, boxes and clouds always use the mesh itself. It stays in the scene, on layer JOINED
import { THREE, aoSpec } from './scene.js';
import { coarser, surface } from './coarse.js';

export const JOINED = 2;
const WIDE = 256, ROW = 6, SIZE = 3e5; // meshes per line of the table, texels per mesh, and vertices per buffer, so that filling one takes no longer than a picture
// a material's values in the table: name, type, where it is, what has to be defined for it
const VALUES = [['diffuse', 'vec3', 'A.rgb'], ['roughness', 'float', 'A.a'], ['metalness', 'float', 'B.r'], ['normalScale', 'vec2', 'B.gb', 'USE_NORMALMAP'], ['clearcoat', 'float', 'B.a', 'USE_CLEARCOAT'], ['clearcoatRoughness', 'float', 'C.r', 'USE_CLEARCOAT'], ['specularIntensity', 'float', 'C.g', 'USE_SPECULAR']];
const values = b => [...b.color.toArray(), b.roughness, b.metalness, b.normalScale.x, b.normalScale.y, b.clearcoat || 0, b.clearcoatRoughness || 0, b.specularIntensity ?? 1, 0, 0];
// everything else about two materials has to be the same
const differs = new Set(['color', 'vertexColors', '_clearcoat', 'uuid', 'id', 'name', 'version', 'userData', ...VALUES.map(v => v[0])]);
const kind = b => [b.clearcoat > 0, ...Object.keys(b).filter(k => !differs.has(k) && typeof b[k] !== 'function').map(k => b[k]?.isTexture ? b[k].uuid : b[k]?.isColor ? b[k].getHex() : JSON.stringify(b[k]))].join();
// four small numbers per vertex, as the model files have them
const raw = a => a.isInterleavedBufferAttribute ? a.data.array : a.array, packed = (a, type) => !!a?.normalized && raw(a) instanceof type && (a.isInterleavedBufferAttribute ? a.data.stride === 4 && !a.offset : a.itemSize === 4);
function fits(m) {
  const b = m.userData.base, g = m.geometry, a = g.attributes;
  return !!b.isMeshStandardMaterial && !b.transparent && !b.alphaTest && !!g.index && !g.groups.length && !m.isSkinnedMesh && !g.morphAttributes.position && packed(a.position, Int16Array) && packed(a.normal, Int8Array) && (!b.vertexColors || packed(a.color, Uint8Array));
}

const PLACE = `ivec2 row = ivec2(int(spot.w * 32767. + .5)); row = ivec2(row.x % ${WIDE} * ${ROW}, row.y / ${WIDE});
vec4 r0 = texelFetch(table, row, 0), r1 = texelFetch(table, row + ivec2(1, 0), 0), r2 = texelFetch(table, row + ivec2(2, 0), 0);
mat4 batchingMatrix = mat4(r0.x, r1.x, r2.x, 0., r0.y, r1.y, r2.y, 0., r0.z, r1.z, r2.z, 0., r0.w, r1.w, r2.w, 1.);`;
const place = (sh, table, more = '') => { sh.uniforms.table = table; sh.vertexShader = sh.vertexShader.replace('#include <batching_pars_vertex>', 'attribute vec4 spot; uniform highp sampler2D table;').replace('#include <batching_vertex>', PLACE + more); };
const depth = table => { const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }); m.customProgramCacheKey = () => 'join'; m.onBeforeCompile = sh => place(sh, table); return m; };
// the values reach the pixels as plain varyings: `flat` ones make browsers on Apple devices rewrite the whole list of triangles
function look(base, table) {
  const m = base.clone(); m.userData = {}; m.vertexColors = true; aoSpec(m); if (m.clearcoat > 0) m.clearcoat = 1; const ao = m.onBeforeCompile; m.customProgramCacheKey = () => 'join';
  m.onBeforeCompile = sh => {
    const vary = 'varying vec4 lookA, lookB, lookC;\n', when = (on, s) => on ? `#ifdef ${on}\n${s}\n#endif\n` : s + '\n'; ao(sh);
    place(sh, table, ['A', 'B', 'C'].map((c, i) => `\nlook${c} = texelFetch(table, row + ivec2(${3 + i}, 0), 0);`).join('')); sh.vertexShader = vary + sh.vertexShader;
    let f = sh.fragmentShader.replace('#include <normalmap_pars_fragment>', THREE.ShaderChunk.normalmap_pars_fragment); for (const [name, type] of VALUES) f = f.replace(`uniform ${type} ${name};`, `${type} ${name};`);
    sh.fragmentShader = vary + f.replace('void main() {', 'void main() {\n' + VALUES.map(([name, , from, on]) => when(on, `${name} = look${from};`)).join(''));
  };
  return m;
}

// `isBatchedMesh` and the fields with a `_` are what three.js reads to draw several ranges in one call (WEBGL_multi_draw, or one by one without it).
// Its own BatchedMesh finds the mesh with gl_DrawID, which costs a change of state per range on Apple devices. Here the vertices know, and ranges that touch become one
class Ranges { constructor(n) { this.starts = new Int32Array(n); this.counts = new Int32Array(n); this.n = 0; this.end = -1; } clear() { this.n = 0; this.end = -1; } add(from, count) { if (this.end === from) this.counts[this.n - 1] += count; else { this.starts[this.n] = from * 4; this.counts[this.n++] = count; } this.end = from + count; } }
class Joined extends THREE.Mesh {
  constructor(geometry, material, below, n) {
    super(geometry, material); this.isBatchedMesh = true; this._matricesTexture = this._indirectTexture = this._colorsTexture = this.colorTexture = this._multiDrawInstances = null; this.seen = new Ranges(n); this.lit = new Ranges(n); this.use(this.seen);
    Object.assign(this, { frustumCulled: false, castShadow: true, receiveShadow: true, visible: false, matrixAutoUpdate: false, customDepthMaterial: below, onBeforeRender: () => this.use(this.seen), onBeforeShadow: () => this.use(this.lit) });
  }
  use(r) { this._multiDrawStarts = r.starts; this._multiDrawCounts = r.counts; this._multiDrawCount = r.n; }
}

export function joiner(renderer, scene, root, camera) {
  const known = new Set(), entries = [], stands = new Map(), batches = [], queue = []; const table = { value: null }; let timer = 0, making = 0, life = 0;
  const planes = new THREE.Frustum(), M = new THREE.Matrix4(), S = new THREE.Sphere();
  // a mesh's row in the table, and the ball around it
  function write(e) { const { data } = table.value.image, m = e.m, w = m.matrixWorld.elements, i = e.row * ROW * 4; for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) data[i + r * 4 + c] = w[c * 4 + r]; data.set(values(m.userData.base), i + 12); S.copy(m.geometry.boundingSphere).applyMatrix4(m.matrixWorld); e.x = S.center.x; e.y = S.center.y; e.z = S.center.z; e.r = S.radius; e.unit = Math.hypot(w[0], w[1], w[2]) / 32767; table.value.needsUpdate = true; }
  const stood = (o, s) => o.position.equals(s.p) && o.quaternion.equals(s.q) && o.scale.equals(s.s), stand = (o, s) => { s.p.copy(o.position); s.q.copy(o.quaternion); s.s.copy(o.scale); };
  // three.js works out the place of every object again for each picture. Here only what has moved gets a new one, once all objects are known
  const all = root.updateMatrixWorld; scene.matrixAutoUpdate = false; root.updateMatrixWorld = force => { if (force || stands.size !== root.children.length) all.call(root, force); };
  // one buffer of meshes, and one draw call. The meshes' own buffers leave the graphics chip
  function fill(list) {
    const base = list[0].m.userData.base, uvs = !!(base.map || base.normalMap), shapes = [];
    for (const e of list) {
      const { geometry: g, matrixWorld, userData: { base: b } } = e.m, a = g.attributes, n = a.position.count, src = g.index.array, pos = new Int16Array(raw(a.position)), col = b.vertexColors ? raw(a.color) : new Uint8Array(n * 4).fill(255), ix = Uint32Array.from(src); let uv = null;
      for (let j = 3; j < n * 4; j += 4) pos[j] = e.row;
      if (uvs) if (a.uv?.array instanceof Float32Array && a.uv.itemSize === 2 && !a.uv.isInterleavedBufferAttribute) uv = a.uv.array; else { uv = new Float32Array(n * 2); if (a.uv) for (let j = 0; j < n; j++) { uv[j * 2] = a.uv.getX(j); uv[j * 2 + 1] = a.uv.getY(j); } }
      if (matrixWorld.determinant() < 0) for (let j = 0; j < ix.length; j += 3) { ix[j + 1] = src[j + 2]; ix[j + 2] = src[j + 1]; } // a mirrored mesh turns its triangles inside out
      let shape = { pos, nor: raw(a.normal), col, uv, ix }; e.levels = [{ cell: 0, from: 0, count: 0 }]; shapes.push({ level: e.levels[0], at: 0, shape });
      // coarser ones for when it is small on the screen
      if (ix.length > 900) for (let bits = 8, full = surface(shape); bits < 12; bits++) { const less = coarser(shape, bits); if (less.ix.length > shape.ix.length * .7) continue; if (surface(less) < full * .95) break; shape = less; const level = { cell: 1 << bits, from: 0, count: 0 }; shapes.push({ level, at: e.levels.push(level) - 1, shape }); }
    }
    // meshes of the same level lie side by side, so that their ranges touch
    shapes.sort((a, b) => a.at - b.at); let nv = 0, ni = 0; for (const { shape } of shapes) { nv += shape.pos.length / 4; ni += shape.ix.length; }
    const pos = new Int16Array(nv * 4), nor = new Int8Array(nv * 4), col = new Uint8Array(nv * 4), uv = uvs && new Float32Array(nv * 2), ix = new Uint32Array(ni); let v = 0, i = 0;
    for (const { level, shape } of shapes) {
      pos.set(shape.pos, v * 4); nor.set(shape.nor, v * 4); col.set(shape.col, v * 4); if (uvs) uv.set(shape.uv, v * 2);
      level.from = i; for (const j of shape.ix) ix[i++] = j + v; level.count = shape.ix.length; v += shape.pos.length / 4;
    }
    // what is on the graphics chip is not kept here too
    const gone = function () { this.array = null; }, four = (array, name, size, g) => { const d = new THREE.InterleavedBuffer(array, 4); d.onUpload(gone); g.setAttribute(name, new THREE.InterleavedBufferAttribute(d, size, 0, true)); return d; };
    const g = new THREE.BufferGeometry(), spots = four(pos, 'position', 3, g); g.setAttribute('spot', new THREE.InterleavedBufferAttribute(spots, 4, 0, true)); four(nor, 'normal', 3, g); four(col, 'color', 3, g);
    if (uvs) g.setAttribute('uv', new THREE.BufferAttribute(uv, 2).onUpload(gone)); g.setIndex(new THREE.BufferAttribute(ix, 1).onUpload(gone)); g.boundingSphere = new THREE.Sphere();
    const mesh = new Joined(g, look(base, table), depth(table), list.length); mesh.list = list;
    // its shader is made in the background first, so that nothing stops for it
    const started = life, waits = renderer.extensions.has('KHR_parallel_shader_compile'); // without it three.js warns, and there is nothing to wait for
    Promise.resolve().then(() => renderer[waits ? 'compileAsync' : 'compile'](mesh, camera, scene)).catch(() => {}).then(() => { if (started !== life) return; scene.add(mesh); batches.push(mesh); for (const e of list) e.m.geometry.dispose(); making--; api.onBuilt?.(); });
  }
  function build() {
    clearTimeout(timer); if (!queue.length) return; making++; fill(queue.shift()); timer = setTimeout(build, 30); // a pause for pictures and taps in between
  }
  const api = {
    on: true, coarse: true, batches, onBuilt: null, busy: () => queue.length + making > 0,
    // take in what has come onto the car. Called when no more files are on their way, because every call makes buffers of its own
    take(nodes) {
      const kinds = new Map(), keys = new Map(), fresh = [];
      for (const n in nodes) { const o = nodes[n]; if (known.has(o)) continue; known.add(o); o.updateMatrixWorld(true); const s = { p: o.position.clone(), q: o.quaternion.clone(), s: o.scale.clone(), list: [] }; stands.set(o, s); for (const m of o.meshes) if (fits(m) && entries.length + fresh.length < 32767) { const e = { m, o, row: entries.length + fresh.length, levels: null, unit: 0, x: 0, y: 0, z: 0, r: 0 }; s.list.push(e); fresh.push(e); } }
      if (!fresh.length) return; entries.push(...fresh);
      const old = table.value, data = new Float32Array(WIDE * ROW * 4 * Math.ceil(entries.length / WIDE)); old?.dispose(); table.value = new THREE.DataTexture(data, WIDE * ROW, data.length / WIDE / ROW / 4, THREE.RGBAFormat, THREE.FloatType); for (const e of entries) write(e);
      for (const e of fresh) { const b = e.m.userData.base; let k = keys.get(b); if (!k) keys.set(b, k = kind(b)); if (!kinds.has(k)) kinds.set(k, []); kinds.get(k).push(e); }
      for (const list of kinds.values()) { let part = [], n = 0; for (const e of list) { const c = e.m.geometry.attributes.position.count; if (part.length && n + c > SIZE) { queue.push(part); part = []; n = 0; } part.push(e); n += c; } queue.push(part); }
      build();
    },
    // who is drawn from here in this picture. Meshes on layer 0 are up for it; `apart` says which draw themselves all the same
    update(shadows, apart) {
      for (const [o, s] of stands) if (!stood(o, s)) { stand(o, s); o.updateMatrixWorld(true); for (const e of s.list) write(e); }
      if (!api.on) for (const b of batches) b.visible = false; if (!api.on || !batches.length) return;
      camera.updateMatrixWorld(); planes.setFromProjectionMatrix(M.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)); const P = planes.planes, px = camera.projectionMatrix.elements[5] * renderer.domElement.height / 2, eye = camera.position;
      const at = (e, most) => { let k = 0; if (api.coarse) while (k + 1 < e.levels.length && e.levels[k + 1].cell * e.unit <= most) k++; return k; };
      for (const b of batches) {
        const { seen, lit, list } = b, near = [[], [], [], [], []], below = [[], [], [], [], []]; seen.clear(); lit.clear();
        for (let i = 0; i < list.length; i++) {
          const e = list[i], m = e.m; if (!e.o.visible || m.layers.mask !== 1 || m.material !== m.userData.base || !m.visible || !m.receiveShadow || apart(m)) continue;
          m.layers.mask = 1 << JOINED; if (shadows && m.castShadow) below[at(e, .006)].push(e); // less than a dot of the shadow
          // the coarser shape is off by less than about a pixel
          let k = 0; while (k < 6 && P[k].normal.x * e.x + P[k].normal.y * e.y + P[k].normal.z * e.z + P[k].constant >= -e.r) k++; if (k === 6) near[at(e, 1.5 * Math.max(.1, Math.hypot(e.x - eye.x, e.y - eye.y, e.z - eye.z) - e.r) / px)].push(e);
        }
        for (const [ranges, levels] of [[seen, near], [lit, below]]) levels.forEach((l, k) => { for (const e of l) ranges.add(e.levels[k].from, e.levels[k].count); });
        b.visible = seen.n + lit.n > 0;
      }
    },
  };
  // the graphics chip has forgotten everything, and so have we: start over from the meshes
  renderer.domElement.addEventListener('webglcontextrestored', () => { clearTimeout(timer); life++; making = 0; for (const b of batches) scene.remove(b); batches.length = entries.length = queue.length = 0; stands.clear(); const all = [...known]; known.clear(); api.take(all); });
  return api;
}
