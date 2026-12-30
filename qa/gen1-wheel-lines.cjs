// Run node qa/gen1-wheel-lines.cjs in the repository root. These tests use
// the assembled meshes at rest. A connected surface cannot prove a fluid
// passage, a seal, steering clearance or the installed shape of a pipe.
'use strict'
const assert = require('node:assert/strict')
const path = require('node:path')
const {models, parts, T} = require('../check.cjs')
const {figures} = require('../src/mps/workshop.json')
const crossing = require('./bl-triangles.cjs')(T)
const bundle = {}
const src = require('esbuild').buildSync({
  stdin:{contents:"export {MeshBVH} from './src/lib/three-mesh-bvh.module.js'",resolveDir:process.cwd()},
  alias:{three:path.resolve('src/lib/three.module.min.js')},
  bundle:true, platform:'node', format:'cjs', write:false
}).outputFiles[0].text
Function('module',src)(bundle)
const {MeshBVH} = bundle.exports
const I = new T.Matrix4()
const point = p => new T.Vector3(...p)
const print = p => p.toArray().map(x => +x.toFixed(4)).join(',')
const box = g => {if (!g.boundingBox) g.computeBoundingBox(); return g.boundingBox}
const tree = g => g.boundsTree ??= new MeshBVH(g, {indirect:true, maxLeafSize:12})

// Manual views set the order. Positions are regression stations in the
// model, in 100 mm units. They are not measured installation coordinates.
// BK 629776309, pump toward +Z. The controller-side pair points upwards.
// The rear circuits leave through the pump face, RR at smaller X.
// GG 189602507, pump toward -Z. Top to bottom on the page maps to
// increasing X here. The middle two outlets both lead to the rear.
const stations = {
  bk:{FL:[-4.739,6.926,-2.756], FR:[-4.413,6.926,-2.756],
      RR:[-4.960,6.715,-2.089], RL:[-4.192,6.715,-2.089]},
  gg:{FL:[-5.916,6.724,4.110], RR:[-5.668,6.724,4.110],
      RL:[-5.314,6.724,4.110], FR:[-5.066,6.724,4.110]}
}
// Inboard piston cap centres. Test the end against the cap itself as
// well as its assigned corner. The calliper group also includes the pads.
// Location index BK 214916776 (with ABS/DSC, items 9 and 10) and GG
// 558960200 (L3 with TC, items 7 and 8) support leading vs trailing.
// The exact clock angle here is a modelling assumption.
function cap(car, corner) {
  const rear = corner[0] === 'R', side = corner[1] === 'L' ? 1 : -1
  const axle = rear ? (car === 'bk' ? -26.40 : -26.75) : 0
  const track = car === 'gg' ? 15.40 : rear ? 15.25 : 15.35
  const radius = (rear ? car === 'bk' ? 1.4 : 1.57 : 1.60) - .174
  const angle = rear && car === 'bk' ? -1.42 : 1.42
  return point([side*(track/2-(rear ? .033 : .098)), 3.2535+radius*Math.cos(angle), axle+radius*Math.sin(angle)])
}

function intersections(group, other) {
  const hit = new T.Box3()
  for (const g of group) for (const h of other) {
    if (!box(g).intersectsBox(box(h))) continue
    tree(g).bvhcast(tree(h), I, {intersectsTriangles(a,b) {
      crossing(a, b, hit)
      return false
    }})
  }
  return hit.isEmpty() ? null : hit
}

// A common name or material can hide disconnected pieces. Restore separate
// indexed shells, welding matching cap and seam vertices to 0.001 mm precision.
function shells(g) {
  const v = g.attributes.position, indices = g.index.array
  const parent = Array.from({length:v.count}, (_,i) => i)
  function find(i) {
    while (i !== parent[i]) i = parent[i] = parent[parent[i]]
    return i
  }
  const weld = new Map(), groups = new Map()
  for (const i of new Set(indices)) {
    const key = [v.getX(i), v.getY(i), v.getZ(i)].map(x => Math.round(x*1e5)).join(',')
    if (weld.has(key)) parent[i] = weld.get(key)
    else weld.set(key, i)
  }
  for (let i=0; i<indices.length; i+=3) {
    const root = find(indices[i])
    parent[find(indices[i+1])] = root
    parent[find(indices[i+2])] = root
  }
  for (const i of indices) {
    const root = find(i)
    if (!groups.has(root)) groups.set(root, [])
    groups.get(root).push(i)
  }
  return [...groups.values()].map(ids => {
    const p = [], map = new Map()
    for (const i of [...new Set(ids)].sort((a,b)=>a-b)) {
      map.set(i, map.size)
      p.push(v.getX(i),v.getY(i),v.getZ(i))
    }
    return new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(p,3))
      .setIndex(ids.map(i => map.get(i)))
  })
}

// TubeGeometry repeats the seam vertex on each successive ring. Infer
// the stride from the first indexed quad and measure all the rings rather
// than accepting a path from the model's endpoint metadata.
function tube(g) {
  const indices = g.index.array, v = g.attributes.position
  const stride = indices[1], rings = v.count / stride
  if (indices[0] || indices[2] !== 1 || stride < 6 || rings < 5 ||
      !Number.isInteger(rings) || indices.length !== 6*(stride-1)*(rings-1)) return
  const get = i => new T.Vector3().fromBufferAttribute(v,i)
  const centres = []
  let radius
  for (let i=0; i<v.count; i+=stride) {
    if (get(i).distanceTo(get(i+stride-1)) > 1e-5) return
    const center = new T.Vector3()
    for (let j=0; j<stride-1; j++) center.add(get(i+j))
    center.divideScalar(stride-1)
    centres.push(center)
    radius ??= center.distanceTo(get(i))
    for (let j=0; j<stride-1; j++)
      if (Math.abs(center.distanceTo(get(i+j))-radius) > 1e-5) return
  }
  return {centres,radius,geometry:g}
}

// Both HU/CM exploded views specify a 10 mm flare nut across flats.
// Project the shell perpendicular to the port and measure three pairs
// of opposing flats from their midpoints, independently of hex rotation.
function flareNut(g, centre, axis) {
  const ring = [], v = g.attributes.position
  if (box(g).distanceToPoint(centre) > .05) return false
  for (let i=0; i<v.count; i++) {
    const p = new T.Vector3().fromBufferAttribute(v,i).sub(centre)
    if (Math.abs(p[axis]) > .15) return false
    const xy = new T.Vector2(p.x,axis==='z' ? p.y : p.z)
    if (xy.length() < 1e-5 || ring.some(q => q.distanceTo(xy) < 1e-5)) continue
    ring.push(xy)
  }
  if (ring.length !== 6) return false
  ring.sort((a,b) => a.angle()-b.angle())
  const flats = ring.map((p,i) => p.clone().lerp(ring[(i+1)%6],.5))
  return flats.slice(0,3).every((p,i) =>
    Math.abs(p.distanceTo(flats[i+3]) * 100 - 10) < .001)
}

// Follow the actual surface contacts. Neither common ownership nor two
// separate end caps touching their hosts proves a connected route.
function connected(pieces, start, end, required = []) {
  const pending = new Set(pieces), queue = [start]
  for (const group of queue) {
    for (const shell of pending) if (intersections(group,[shell])) {
      pending.delete(shell)
      queue.push([shell])
    }
  }
  return required.every(g => !pending.has(g)) && queue.slice(1).some(group => intersections(group,end))
}
{
  const block = x => new T.BoxGeometry(1,1,1).translate(x,0,0)
  const a=[block(0)], b=[block(3)]
  const halves = [block(.75),block(2.25)]
  assert(!connected(halves,a,b),'separate ends cannot form a continuous pipe')
  assert(connected([...halves,block(1.5)],a,b),'intermediate fitting must close the route')
  const stray = block(8)
  assert(!connected([...halves,block(1.5),stray],a,b,[stray]),'required tube must belong to the route')
}

// GG location index item 6. The model represents one passage per rear
// line by a barrel flanked by two nuts. Check the three shells are seated
// around the hard line. The drawing does not specify their exact shape.
function hasRearJoint(pieces, pipe) {
  const x = g => box(g).getCenter(new T.Vector3()).x
  const fittings = pieces.filter(g => {
    const p = box(g).getCenter(new T.Vector3())
    return Math.abs(p.x-.64)<.4 && Math.abs(p.z+3.5)<.3 &&
      box(g).getSize(new T.Vector3()).length()<.45 && intersections([g],[pipe])
  }).sort((a,b) => x(a)-x(b))
  if (fittings.length !== 3) return false
  const [a,b,c] = fittings
  return x(c)-x(a)>.2 && connected([b],[a],[c])
}

const failures = []
for (const car of ['bk','gg']) {
  const bk = car === 'bk', groups = new Map()
  for (const id of (bk ? ['629757814','629776309'] : ['189586970','189602507']))
    assert(figures[car].absHydraulic.includes(id), car+' missing drawing '+id)
  assert(figures[car].brakes.includes(bk ? '214916776' : '558960200'), car+' missing brake location index')
  for (const [key,part] of Object.entries(parts)) {
    if (part.vehicle !== car || part.system === 'internal') continue
    const node = models[part.file].getObjectByName(key)
    node.updateWorldMatrix(true, true)
    groups.set(part.key, node.children.map(mesh => {
      assert(mesh.matrixWorld.equals(I),key+' must use world coordinates')
      return mesh.geometry
    }))
  }
  assert.deepEqual([...groups.keys()].filter(k => k.startsWith('brakeLine')).sort(),
    ['brakeLineFL','brakeLineFR','brakeLineRL','brakeLineRR'], car+' wheel circuit identities')
  for (const [corner, station] of Object.entries(stations[car])) {
    const key = 'brakeLine'+corner, name = car+'_'+key, target = 'caliper'+corner
    const record = parts[name], line = groups.get(key)
    const expected = new Map([['dsc',point(station)],[target,cap(car,corner)]])
    const issue = msg => failures.push(name+' '+msg)
    assert.equal(record.wheelCircuit,corner,name+' corner tag')
    assert.deepEqual(record.connects,[...expected.keys()],name+' hosts')
    assert.equal(record.ends.length,2,name+' ends')
    const actual = new Map()
    for (const [id,group] of groups) {
      if (id === key) continue
      const hit = intersections(line, group)
      if (!hit) continue
      actual.set(id,hit)
      if (!expected.has(id) && (!id.startsWith('brakeLine') || key<id))
        issue('crosses '+id+' near '+print(hit.getCenter(new T.Vector3())))
    }
    for (const [i,[id,location]] of [...expected].entries()) {
      const region = actual.get(id), radial = i ? .205 : .098
      if (!region) {issue('no mesh contact with '+id); continue}
      if (point(record.ends[i]).distanceTo(location)>radial)
        issue('endpoint outside '+id+' station')
      if (region.min.distanceTo(location)>radial || region.max.distanceTo(location)>radial)
        issue('off-port '+id+' contact at '+print(region.min)+' to '+print(region.max))
    }
    // Check the bracket against the actual upright, not an origin or an
    // assumed attachment coordinate. Test each degree of rim rotation.
    const caliper=groups.get(target),upright=groups.get('hub'+corner)
    const hardware=caliper.flatMap(shells)
    if(!connected(hardware,upright,line,hardware))
      issue('disconnected guide, carrier or fitting')
    if(intersections(caliper,groups.get('upper'+corner)||[]))
      issue('bracket crosses upper arm')
    const rim=groups.get('wheel'+corner)
    const axle=corner[0]==='F'?0:bk?-26.4:-26.75
    const matrix=new T.Matrix4(), rotation=new T.Matrix4()
    const center=new T.Matrix4().makeTranslation(0,3.2535,axle)
    const inverse=center.clone().invert()
    for(let degrees=0; degrees<360; degrees++){
      matrix.multiplyMatrices(center,rotation.makeRotationX(degrees*Math.PI/180)).multiply(inverse)
      for(const item of [...caliper,...line])for(const g of rim){
        if(tree(item).bvhcast(tree(g),matrix,{intersectsTriangles:(a,b)=>crossing(a,b)})){
          issue('rim crosses '+(line.includes(item)?'pipe or hose':'caliper')+' at '+degrees+' degrees')
          degrees=360
        }
      }
    }
    const pieces = line.flatMap(shells)
    const tubes = pieces.map(tube).filter(Boolean)
    const hard = tubes.find(t => Math.abs(t.radius-.024)<1e-5)
    const flex = tubes.find(t => Math.abs(t.radius-.052)<1e-5)
    // The radii and lead angle here are regression bounds for this drawing.
    // No service dimension is inferred for the wheel hoses.
    if (!hard || !flex) issue('missing rigid or flexible tube')
    else {
      const [p,q] = hard.centres
      const axis = bk && corner[0]==='R' ? 'z' : 'y'
      if (!pieces.some(g => flareNut(g,expected.get('dsc'),axis)))
        issue('missing 10 mm across-flats flare nut at DSC outlet')
      const offset = p.clone().sub(expected.get('dsc'))
      if (Math.abs(offset[axis])>.105 || offset.setComponent(axis==='z'?2:1,0).length()>.002)
        issue('pipe start off DSC axis at '+print(p))
      if (q.clone().sub(p).normalize()[axis]<.96) issue('incorrect DSC exit direction')
      if (hard.centres.at(-1).distanceTo(flex.centres[0])>.25) issue('pipe-to-hose ends too far apart')
      if (flex.centres.at(-1).distanceTo(expected.get(target))>.4) issue('hose ends away from cap')
      if (corner[0] === 'R') {
        const floor = hard.centres.filter(p => p.z < -9 && p.z > -16)
        if (!floor.length || floor.some(p => (bk ? p.x>=0 : p.x<=0)))
          issue('rear pipe missing or on opposite side of underfloor')
        if (!bk && !hasRearJoint(pieces,hard.geometry))
          issue('missing or disconnected rear brake pipe joint')
      }
    }
    if (!connected(pieces,groups.get('dsc'),groups.get(target),tubes.map(t => t.geometry)))
      issue('no connected surface path via both tubes')
  }
  console.log(car.toUpperCase(), 'screened four wheel circuits against', groups.size-1, 'other assembled groups each')
}
assert.equal(failures.length,0,failures.join('\n'))
console.log('Eight caliper carriers seated. Checked 2,880 rim positions against the calipers and wheel lines.')
console.log('Eight DSC outlets with 10 mm flare nuts, two GG rear unions and eight matching caliper seats connected at rest.')
