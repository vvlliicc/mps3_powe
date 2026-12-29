// Car coordinates that move with a part. No 3D library in here: the viewer, the scripts and the checks share it.
// Views, labels, turning points and measuring lines are written as car coordinates. `was` beside them says where the part they belong to stood
// when they were made: { part: [x, y, z] }, the middle of its box on the driver's side, in app units.

export const add = (p, d) => p.map((v, i) => v + d[i]);

// the fields that hold car coordinates, each with how to pass its points through `f`
const turn = (m, f) => ({ ...m, ...(m.pivot && { pivot: f(m.pivot) }), ...(m.center && { center: f(m.center) }), ...(m.also && { also: m.also.map(a => turn(a, f)) }) });
export const FIELDS = {
  view: (v, f) => v.wide ? v : { ...v, from: f(v.from), at: f(v.at) }, // `wide` shows a whole area and stays where it is
  label: (p, f) => f(p),
  anchor: (p, f) => f(p),
  head: (h, f) => ({ ...h, at: f(h.at) }),
  measure: (m, f) => ({ ...m, from: f(m.from), to: f(m.to) }),
  motion: turn,
  pose: (p, f) => Array.isArray(p) ? p.map(q => turn(q, f)) : turn(p, f),
};

// a copy of a step, job, cause or part with all its points passed through `f`
export function mapPlaces(o, f) {
  const out = { ...o }; for (const k in FIELDS) if (o[k]) out[k] = FIELDS[k](o[k], f); return out;
}
// the points in one field, as a list
export function pointsIn(o, field) { const list = []; if (o[field]) FIELDS[field](o[field], p => (list.push(p), p)); return list; }

// how far a part is from where it `was`; null if that isn't known. `stand`: where every part is now, by id
export function offset(was, stand, id) {
  if (!was) return null; const k = was[id] ? id : Object.keys(was)[0], now = stand[k]; return now ? now.map((v, i) => v - was[k][i]) : null;
}
// the same thing at the place where its part is now
export function follow(o, stand, id = o.part) {
  const d = offset(o.was, stand, id); return !d || d.every(v => Math.abs(v) < .005) ? o : mapPlaces(o, p => add(p, d));
}
