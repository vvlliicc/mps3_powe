// What the closed car hides behind its own parts. model/inside.json, written by scripts/inside.mjs, says for each mesh from which directions it can be seen
// while every part is in its place. A part that is off, moved or see-through uncovers only what lies behind it. Without that file everything is drawn.
// Direction `i` of `n`, spread evenly over a sphere
export function direction(i, n) { const y = 1 - 2 * (i + .5) / n, r = Math.sqrt(1 - y * y), a = i * 2.399963229728653; return [r * Math.cos(a), y, r * Math.sin(a)]; }
// how far from a line of sight a recorded direction still counts: the widest gap between them is 2.7 / √n, the rest is for what shows only in between
const reach = n => 3.4 / Math.sqrt(n);

export function unseen(file, nodes, home) {
  // a state of the car: its record holds while every object in it is in place, whatever else is on the car
  const n = file?.directions, dirs = Float32Array.from({ length: n * 3 || 0 }, (_, i) => direction(Math.floor(i / 3), n)[i % 3]), cos = Math.cos(reach(n)), sin = Math.sin(reach(n));
  const states = (file?.states || []).map(({ box, seen }) => {
    const rows = {}; for (const k in seen) { const [ball, ...rest] = seen[k].split(' '), [x, y, z, r] = ball.split(',').map(Number); rows[k] = { k, away: false, covers: rest.some(t => t !== '*'), x, y, z, r, bits: rest.map(t => t === '*' ? null : Uint8Array.from(atob(t), c => c.charCodeAt(0))) }; }
    return { box, rows, all: Object.values(rows), out: [], holds: false };
  });
  const far = (X, Y, Z) => Math.sqrt(X * X + Y * Y + Z * Z);
  const inPlace = (o, h) => o.visible && !o.fade.k && o.position.equals(h.p) && o.quaternion.equals(h.q) && o.meshes.every(m => m.visible && (m.material === m.userData.base || m.userData.skin && m.userData.skin.opacity === m.userData.base.opacity));
  let ex = 0, ey = 0, ez = 0;
  // can some line of sight to this mesh be open? They all lie in a cone around the one to its middle, `s` is the sine of its half angle
  function open(out, bits, { x, y, z, r }) {
    const X = ex - x, Y = ey - y, Z = ez - z, d = far(X, Y, Z), s = r / d; if (s >= 1) return true;
    // the directions near this one: they are in order of their height, so they are close together in the record
    const c = Math.sqrt(1 - s * s), wide = c * cos - s * sin, h = Math.sqrt(2 - 2 * wide), mid = 1 - Y / d, to = Math.min(bits.length - 1, (mid + h) / 2 * n >> 3);
    for (let b = Math.max(0, (mid - h) / 2 * n >> 3); b <= to; b++) for (let v = bits[b]; v; v &= v - 1) { const i = (b * 8 + 31 - Math.clz32(v & -v)) * 3; if (dirs[i] * X + dirs[i + 1] * Y + dirs[i + 2] * Z >= wide * d) return true; }
    // or does it lie behind something that is out of place: do the two cones meet?
    for (const o of out) { const S = o.r / o.d; if (S >= 1) return true; if (o.d - o.r < d + r && o.X * X + o.Y * Y + o.Z * Z >= (c * Math.sqrt(1 - S * S) - s * S) * d * o.d) return true; }
    return false;
  }
  return {
    // looks at the car for a new picture. Whether anything can be hidden in it: only from outside the car, and with no more than 200 objects out of place. One that isn't loaded is out of place too
    look({ x, y, z }) {
      ex = x; ey = y; ez = z; let any = false;
      for (const st of states) {
        const [a, b, c, d, e, f] = st.box; st.holds = x < a || y < b || z < c || x > d || y > e || z > f; if (!st.holds) continue;
        st.out = []; for (const row of st.all) { row.away = !nodes[row.k]?.balls || !inPlace(nodes[row.k], home[row.k]); if (!row.away || !row.covers) continue; const X = x - row.x, Y = y - row.y, Z = z - row.z; st.out.push({ X, Y, Z, r: row.r, d: far(X, Y, Z) }); }
        st.holds = st.out.length <= 200; any ||= st.holds;
      }
      return any;
    },
    // is mesh `i` of object `k` hidden from there?
    hides(k, i) { for (const st of states) if (st.holds) { const row = st.rows[k]; if (row && !row.away && row.bits[i] && !open(st.out, row.bits[i], nodes[k].balls[i])) return true; } return false; },
  };
}
