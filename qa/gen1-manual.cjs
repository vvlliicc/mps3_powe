// Build just the Gen 1 family and inspect the finished, material-merged meshes.
// Run from the project root. JSON on stdout feeds gen1-manual.py.
'use strict'
const assert = require('node:assert/strict')
const path = require('node:path')
const bundle = require('esbuild').buildSync({
  stdin:{contents:`
    import './src/bl/family.js'
    import {finish} from './src/bl/kit.js'
    finish()
    export {bayLook,frameBay,swapsShroud} from './src/mps/bay-frame.js'
    export {T,models,parts,tire} from './src/bl/kit.js'
    export {MeshBVH} from './src/lib/three-mesh-bvh.module.js'
  `,resolveDir:process.cwd()},
  alias:{three:path.resolve('src/lib/three.module.min.js')},
  bundle:true,platform:'node',format:'cjs',write:false
}).outputFiles[0].text
const mod = {}
Function('module',bundle)(mod)
const {T,models,parts,tire,MeshBVH} = mod.exports
const cross = require('./bl-triangles.cjs')(T)
const identity = new T.Matrix4()
const geom = new Map()
const metrics = {}
const mm = x => Math.round(1e4*x)/100
const xyz = vector => vector.toArray().map(mm)
const id = (car,k) => car + (k === 'MPS' ? '' : '_') + k
const tree = g => g.boundsTree ??= new MeshBVH(g, {indirect:true,maxLeafSize:12})
const bounds = g => { if(!g.boundingBox) g.computeBoundingBox(); return g.boundingBox }
const touch = (a,b) => bounds(a).intersectsBox(bounds(b)) &&
  tree(a).bvhcast(tree(b), identity, {intersectsTriangles:(s,t)=>cross(s,t)})

// A material can contain many disconnected pieces. Separate indexed triangle
// components before following a tube. Rejoin coincident cap and seam vertices
// within a 0.001 mm grid. This is numerical bookkeeping, not a fit tolerance.
function shells(g) {
  const p = g.attributes.position, ix = g.index.array
  const parent = new Uint32Array(p.count).map((_,i)=>i)
  function root(i) {
    while (parent[i] !== i) i = parent[i] = parent[parent[i]]
    return i
  }
  const map = new Map()
  for (let i = 0; i<p.count; i++) {
    const pos = [p.getX(i),p.getY(i),p.getZ(i)].map(k=>Math.round(k*1e5)).join('/')
    if (map.has(pos)) parent[i] = map.get(pos)
    else map.set(pos,i)
  }
  for (let i=0;i<ix.length;i+=3) {
    const a = root(ix[i])
    parent[root(ix[i+1])] = a
    parent[root(ix[i+2])] = a
  }
  const sets = new Map()
  for (const i of ix) {
    const a = root(i)
    if (!sets.has(a)) sets.set(a,[])
    sets.get(a).push(i)
  }
  return Array.from(sets.values(), indices => {
    const xyz = [], ids = new Map()
    const local = indices.map(i=>{
      if (!ids.has(i)) {
        ids.set(i,ids.size)
        xyz.push(p.getX(i),p.getY(i),p.getZ(i))
      }
      return ids.get(i)
    })
    return new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(xyz,3)).setIndex(local)
  })
}

// End regions alone can miss a break halfway along a hose. Build a graph
// from actual triangle witnesses between shells. Mates are terminal nodes
// only, so the route cannot take a shortcut through an unrelated assembly.
function route(key, part) {
  const pieces = geom.get(key).flatMap(shells)
  const endpoints = part.connects.map(k=>geom.get(id(part.vehicle,k)))
  const adjacency = pieces.map(()=>[])
  for (let a=0;a<pieces.length;a++) for(let b=0;b<a;b++) {
    if (touch(pieces[a],pieces[b])) {adjacency[a].push(b); adjacency[b].push(a)}
  }
  const seen = new Set()
  const reaches = []
  for (let start=0;start<pieces.length;start++) {
    if (seen.has(start)) continue
    const queue = new Set([start])
    for (const cur of queue) {
      seen.add(cur)
      for (const next of adjacency[cur]) queue.add(next)
    }
    const connected = endpoints.map(mates=>[...queue].some(i=>mates.some(g=>touch(pieces[i],g))))
    if (process.env.TRACE_ROUTE?.split(',').includes(key)) {
      const box = [...queue].reduce((b,i)=>b.union(bounds(pieces[i])), new T.Box3())
      console.error(key, connected, queue.size, xyz(box.min), xyz(box.max))
    }
    reaches.push(connected)
  }
  return {
    mates:part.connects,
    ends:part.ends.map(p=>p.map(mm)),
    shells:pieces.length, components:reaches.length,
    joined:reaches.some(row=>row.every(Boolean)),
    reached:part.connects.map((_,i)=>reaches.some(row=>row[i]))
  }
}

for (const [key,part] of Object.entries(parts)) {
  assert(['bk','gg'].includes(part.vehicle),key)
  assert.equal(id(part.vehicle,part.key),key)
  const obj = models[part.file].getObjectByName(key)
  assert(obj && obj.children.length,key)
  const box = new T.Box3()
  let triangles = 0
  const lens = []
  geom.set(key,obj.children.map(({geometry:g,material:m})=>{
    const points = g.attributes.position
    assert(points.count && points.array.every(Number.isFinite),key+' positions')
    assert(g.attributes.normal.array.every(Number.isFinite),key+' normals')
    assert(g.index.count && g.index.count%3===0 && g.index.array.every(i=>i<points.count),key+' faces')
    triangles += g.index.count/3
    box.union(bounds(g))
    if (/^(head|tail)[LR]$/.test(part.key) && m.transparent && m.opacity<.5) {
      lens.push(...shells(g))
    }
    return g
  }))
  const stats = metrics[key] = {
    name:part.name, system:part.system, section:part.section, manual:part.manual, triangles,
    min:xyz(box.min), max:xyz(box.max), size:xyz(box.getSize(new T.Vector3()))
  }
  if (lens.length) {
    stats.lens = lens.map(shell=>xyz(bounds(shell).getSize(new T.Vector3())))
    if (lens.length===2) {
      const [a,b] = lens
      assert(!touch(a,b),key+' rear lens intersection')
      const hit = tree(a).closestPointToGeometry(b,identity)
      assert(hit?.distance>0,key+' rear cover gap')
      stats.coverGap = mm(hit.distance)
    }
  }
  if (key==='gg_washer') {
    stats.fillerX=require('./gg-washer.cjs')({T,obj,grille:models.body.getObjectByName('gg_bulkhead'),
      hood:models.body.getObjectByName('gg_hood'),screen:models.body.getObjectByName('gg_screen'),shells,bounds,touch,mm})
  }
  if (key==='bk_turboPipe') {
    const seats = obj.children.filter(m=>m.material.color.getHex()===0xaa6945)
      .flatMap(m=>shells(m.geometry)).sort((a,b)=>bounds(a).min.z-bounds(b).min.z)
    assert.equal(seats.length,2,'375026126 sealing washer count')
    assert(bounds(seats[0]).max.z<bounds(seats[1]).min.z,'overlapping turbo washers')
    stats.washers = seats.length
  }
  // Ignore raised tyre lettering and exterior mouldings when measuring track.
  if (part.key.startsWith('tyre')) {
    const carcass = obj.children.find(c=>c.material===tire)
    stats.carcassX = mm(bounds(carcass.geometry).getCenter(new T.Vector3()).x)
  }
}
for (const [key,part] of Object.entries(parts)) {
  if (part.ends || part.connects) {
    assert(part.ends?.length && part.ends.length===part.connects?.length,key+' endpoints')
    metrics[key].route = route(key,part)
  } else if(part.vehicle==='gg' && (part.system==='fuel'||['master','washer','expansion','psPump','psBottle','fillerNeck'].includes(part.key))){
    // A connected hose can still hide detached float arms or spring
    // rings. The left and right mounting straps are independent.
    const straps=key==='gg_straps'
    assert.equal(route(key,{...part,connects:[],ends:[]}).components,straps?2:1,key+' detached hardware')
  }
}
// GG US LHD. The radii bound reconstructed contacts in this scene.
// They are not manufacturing tolerances or hydraulic tests.
const ggSeats={
 washer:{
  aprons:[[-6.69,6.59,5.196,.17],[-6.96,6.927,3.606,.077],[-6.528,7.31,-2.107,.087]],
  rails:[[-5.065,3.936,4.956,.222]],
  bulkhead:[[-6.526,8.013,-3.73,.108],[-3.48,8.34,-3.569,.173],[3.48,8.34,-3.569,.173]]
 },
 expansion:{shroud:[[-1.677,6.46,6.778,.166],[-.607,6.46,6.778,.166]],ventHose:[[-.722,6.692,6.066,.1]]}
}
for(const [name,mates] of Object.entries({psPressure:['psPump','rack'],psReturn:['rack','psBottle'],ventHose:['expansion','fillerNeck']})){
 const key='gg_'+name,p=parts[key]
 assert.deepEqual(p.connects,mates,key+' routing')
 assert.equal(metrics[key].route.components,1,key+' loose fitting')
 assert(metrics[key].route.joined,key+' interrupted hose')
 ggSeats[name]=Object.fromEntries(mates.map((m,i)=>[m,[[...p.ends[i],.13]]]))
}
for(const [name,regions] of Object.entries(ggSeats)){
 const key='gg_'+name,seen=new Set()
 for(const [other,geometry] of geom){
  if(!other.startsWith('gg')||other===key||parts[other].sectionOnly)continue
  const line=new T.Line3(),seats=regions[parts[other].key]
  for(const a of geom.get(key))for(const b of geometry)if(bounds(a).intersectsBox(bounds(b))){
   tree(a).bvhcast(tree(b),identity,{intersectsTriangles:(s,t)=>{
    if(!cross(s,t,null,line))return false
    for(const pt of [line.start,line.end]){
     const seat=seats?.find(([x,y,z,r])=>pt.distanceTo(new T.Vector3(x,y,z))<r)
     assert(seat,key+' unexpected crossing at '+other+' '+xyz(pt))
     seen.add(seat)
    }
    return false
   }})
  }
 }
 for(const [host,seats] of Object.entries(regions))for(const seat of seats)assert(seen.has(seat),key+' missing seat '+host+' '+seat)
}
const ggIn=parts.gg_psPressure.ends[1],ggOut=parts.gg_psReturn.ends[0],ggTank=parts.gg_psReturn.ends[1]
assert(ggIn[0]>2 && ggOut[0]>2 && ggOut[0]>ggIn[0]+.2,'576909530 pressure 5 and return 6 at LH rack input')
assert(ggTank[1]<6.6 && ggTank[0]<-3.5,'573170842 return at underside of reservoir')
assert(metrics.gg_psReturn.max[2]>metrics.gg_rad.max[2],'578738395 front cross pipe omitted')
assert(metrics.gg_psReturn.max[0]>metrics.gg_rad.max[0]*.8,'578738395 left return leg omitted')
for(const [k,section,rows] of [['washer','washerTank',[1,2,3,4]],['psBottle','powerSteering',[7,8,9]],['psPressure','steeringGear',[5]],['psReturn','steeringGear',[6]],['ventHose','fan',[5]],['expansion','fan',[6]]]){
 const p=parts['gg_'+k]
 assert(p.section===section && rows.every(i=>p.drawingRows.includes(i)),k+' procedure mismatch')
}
// BK 681712452. Check the actual merged meshes, including both end bands,
// pressure eye and the two washers on opposite sides of the eye.
const bkHardware=key=>models.body.getObjectByName('bk_'+key).children.flatMap(m=>shells(m.geometry))
const bkInlet=parts.bk_psFeed.ends,bkPressure=parts.bk_psPressure.ends,bkReturn=parts.bk_psReturn.ends
const bandBoxes=bkHardware('psFeed').map(bounds).filter(b=>{
 const d=b.getSize(new T.Vector3())
 return d.x<.09&&d.y>.21&&d.z>.21
})
assert.equal(bandBoxes.length,2,'681712452 item 3 hose bands')
for(const end of bkInlet){
 const pt=new T.Vector3(...end)
 assert.equal(bandBoxes.filter(b=>b.getCenter(new T.Vector3()).distanceTo(pt)<.16).length,1,'681712452 item 4 band placement')
}
const eyeParts=bkHardware('psPressure').filter(g=>{
 const c=bounds(g).getCenter(new T.Vector3()),[x,,z]=bkPressure[0]
 return Math.hypot(c.x-x,c.z-z)<.01
})
const eyeBoxes=eyeParts.map(bounds).sort((a,b)=>a.min.y-b.min.y)
const height=b=>b.max.y-b.min.y
const washers=eyeBoxes.filter(b=>height(b)<.03),eye=eyeBoxes.find(b=>height(b)>.1&&height(b)<.13)
const bolt=eyeBoxes.find(b=>height(b)>.20),head=eyeBoxes.find(b=>height(b)>.05&&height(b)<.08)
assert.equal(washers.length,2,'681712452 item 2 sealing washers')
assert(eye&&bolt&&head&&washers[0].min.y<eye.min.y&&washers[1].max.y>eye.max.y&&
 washers.every(w=>w.intersectsBox(eye)&&w.intersectsBox(bolt))&&head.min.y>washers[1].max.y,
 '681712452 eye, washers and bolt stack')
assert(bkInlet[0][1]>7.15&&bkInlet[0][1]>bkInlet[1][1]&&bkInlet[0][1]>bkReturn[1][1],'681712452 raised suction elbow')
assert(bkPressure[0][0]<0&&bkPressure[1][0]>2.5&&bkReturn[0][0]>2.5&&
 new T.Vector3(...bkPressure[1]).distanceTo(new T.Vector3(...bkReturn[0]))>.17,'270918167 separate LHD valve seats')
assert(metrics.bk_psReturn.max[2]>metrics.bk_rad.max[2]&&metrics.bk_psReturn.max[0]>350,'270918167 front cooler')
for(const name of ['psBottle','psPump','rack']){
 const key='bk_'+name
 assert.equal(route(key,{...parts[key],connects:[],ends:[]}).components,1,key+' detached steering hardware')
}
// BK 375011056 and 375026126. Both liquid circuits share one
// vehicle group but have four different ports. Check every intersection,
// including the steering rack under the rigid water line. The thresholds
// bound the modeled seats and are not Mazda assembly tolerances.
const bkFluidRoutes={
 psFeed:['psBottle','psPump'],psPressure:['psPump','rack'],psReturn:['rack','psBottle'],
 turboPipe:['snail','turboWater'],turboWater:['turboPipe','block'],
 turboEgr:['snail','egr'],turboFeed:['block','snail'],turboReturn:['snail','block']
}
for(const [name,mates] of Object.entries(bkFluidRoutes)){
 const key='bk_'+name
 const p=parts[key]
 assert.deepEqual(p.connects,mates,key+' routing')
 assert.equal(metrics[key].route.components,1,key+' loose fitting')
 assert(metrics[key].route.joined,key+' cannot reach both ends')
 const found=new Set()
 for(const [other,geometry] of geom){
  if(!other.startsWith('bk')||other===key||parts[other].sectionOnly)continue
  const neighbor=parts[other].key,i=mates.indexOf(neighbor)
  const line=new T.Line3()
  for(const a of geom.get(key))for(const b of geometry)if(bounds(a).intersectsBox(bounds(b))){
   tree(a).bvhcast(tree(b),identity,{intersectsTriangles:(s,t)=>{
    if(!cross(s,t,null,line))return false
    assert(i>=0,key+' crosses '+other)
    const centre=new T.Vector3(...p.ends[i])
    const region=name==='turboReturn'&&i===0?.25:.17
    for(const point of [line.start,line.end])assert(point.distanceTo(centre)<region,key+' secondary contact with '+other)
    found.add(neighbor)
    return false
   }})
  }
 }
 assert.deepEqual(found,new Set(mates),key+' missing host')
}
const atTurbo=k=>parts['bk_'+k].ends[parts['bk_'+k].connects.indexOf('snail')]
const [supply,drain,water,egr]=['turboFeed','turboReturn','turboPipe','turboEgr'].map(atTurbo)
assert(supply[1]>5.052&&drain[1]<5.052&&water[2]<-1.623&&egr[2]>-1.623)
assert(drain[1]<Math.min(water[1],egr[1]),'375026126 lower flange must remain free for the oil drain')
// Confirm each new mounting pair on the exported surfaces independently
// of the distance check. These are joints, not new tolerance exceptions.
for(const [car,pairs] of Object.entries(require('./gen1-seats.json'))){
  for(const pair of pairs){
    const [a,b]=pair.split('/').map(k=>id(car,k))
    assert(geom.get(a).some(g=>geom.get(b).some(h=>touch(g,h))),car+' open seat '+pair)
    for(const [host,mate] of [[a,b],[b,a]])(metrics[host].seats??=[]).push(mate)
  }
}
require('./gen1-framing.cjs')(mod.exports)
require('./gen1-bay.cjs')({T,models,geom,shells,touch})
require('./gen1-cap-lift.cjs')({T,models,parts,tree,touch,shells})
require('./gen1-cooler-seats.cjs')({T,geom,shells,touch})
process.stdout.write(JSON.stringify(metrics)+'\n')
