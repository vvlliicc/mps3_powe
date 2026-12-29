// A coarser copy of a mesh, for when it is small on the screen: all vertices in one cell of a grid move to their middle, and triangles that end up without a surface go.
// The grid's cells are 2^bits of the mesh's 65,536 steps wide (8 bits or more). Everything that shared a place still does, so no cracks open.
// Corners in one cell stay apart where the surface or its picture turns, so that a big flat face keeps its light
export function coarser({ pos, nor, col, uv, ix }, bits) {
  const n = pos.length / 4, size = 1 << Math.ceil(Math.log2(n * 2 + 2)), mask = size - 1, cells = new Int32Array(size).fill(-1), corners = new Int32Array(size).fill(-1);
  const cell = new Int32Array(n), key = new Int32Array(n), sum = new Float64Array(n * 4), corner = new Int32Array(n), first = new Int32Array(n), look = new Int32Array(n); let nc = 0, nv = 0;
  for (let i = 0; i < n; i++) {
    const x = pos[i * 4], y = pos[i * 4 + 1], z = pos[i * 4 + 2], k = (x + 32768 >> bits) << 16 | (y + 32768 >> bits) << 8 | z + 32768 >> bits;
    let h = Math.imul(k, 0x9e3779b1) >>> 8 & mask; while (cells[h] >= 0 && key[cells[h]] !== k) h = h + 1 & mask;
    let c = cells[h]; if (c < 0) { c = cells[h] = nc++; key[c] = k; } cell[i] = c; sum[c * 4] += x; sum[c * 4 + 1] += y; sum[c * 4 + 2] += z; sum[c * 4 + 3]++;
    const l = (nor[i * 4] >> 5 & 7) << 6 | (nor[i * 4 + 1] >> 5 & 7) << 3 | nor[i * 4 + 2] >> 5 & 7 | (uv ? (Math.round(uv[i * 2] * 8) & 15) << 13 | (Math.round(uv[i * 2 + 1] * 8) & 15) << 9 : 0);
    h = Math.imul(c * 31 + l, 0x9e3779b1) >>> 8 & mask; while (corners[h] >= 0 && (cell[first[corners[h]]] !== c || look[corners[h]] !== l)) h = h + 1 & mask;
    if (corners[h] < 0) { first[nv] = i; look[nv] = l; corners[h] = nv++; } corner[i] = corners[h];
  }
  const out = { pos: new Int16Array(nv * 4), nor: new Int8Array(nv * 4), col: new Uint8Array(nv * 4), uv: uv && new Float32Array(nv * 2), ix: null };
  for (let j = 0; j < nv; j++) {
    const i = first[j] * 4, c = cell[first[j]] * 4; for (let a = 0; a < 3; a++) out.pos[j * 4 + a] = Math.round(sum[c + a] / sum[c + 3]); out.pos[j * 4 + 3] = pos[i + 3];
    for (let a = 0; a < 4; a++) { out.nor[j * 4 + a] = nor[i + a]; out.col[j * 4 + a] = col[i + a]; } if (uv) { out.uv[j * 2] = uv[i / 2]; out.uv[j * 2 + 1] = uv[i / 2 + 1]; }
  }
  const to = new Uint32Array(ix.length); let k = 0;
  for (let j = 0; j < ix.length; j += 3) { const a = ix[j], b = ix[j + 1], c = ix[j + 2]; if (cell[a] === cell[b] || cell[b] === cell[c] || cell[a] === cell[c]) continue; to[k++] = corner[a]; to[k++] = corner[b]; to[k++] = corner[c]; }
  out.ix = to.slice(0, k); return out;
}
// how much surface it has. Thin fins and raised letters fall flat between two cells: a copy that has lost some of it can't stand in for the mesh
export function surface({ pos, ix }) {
  let sum = 0;
  for (let j = 0; j < ix.length; j += 3) {
    const a = ix[j] * 4, b = ix[j + 1] * 4, c = ix[j + 2] * 4, x = pos[b] - pos[a], y = pos[b + 1] - pos[a + 1], z = pos[b + 2] - pos[a + 2], u = pos[c] - pos[a], v = pos[c + 1] - pos[a + 1], w = pos[c + 2] - pos[a + 2];
    sum += Math.hypot(y * w - z * v, z * u - x * w, x * v - y * u);
  }
  return sum;
}
