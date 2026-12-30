// BK 555509635 and GG 465643780. Validate which fittings carry the
// pressure signal, the bleed branch and the return independently.
// gen1-manual.cjs also checks the connected mesh of each entire hose.
'use strict'
const assert=require('node:assert/strict')
const path=require('node:path')
const {models,parts,T}=require('../check.cjs')
const crossing=require('./bl-triangles.cjs')(T)
const bundle={}
Function('module',require('esbuild').buildSync({
 stdin:{contents:"export {MeshBVH} from './src/lib/three-mesh-bvh.module.js'",resolveDir:process.cwd()},
 alias:{three:path.resolve('src/lib/three.module.min.js')},bundle:true,platform:'node',format:'cjs',write:false
}).outputFiles[0].text)(bundle)
const {MeshBVH}=bundle.exports
const tree=g=>g.boundsTree??=new MeshBVH(g,{indirect:true})
let code='bk'
const mesh=k=>models.body.getObjectByName(code+'_'+k).children
const part=k=>parts[code+'_'+k]
const I=new T.Matrix4(),witness=new T.Line3()
function touches(a,b,seat,tolerance=.095){
 const at=seat&&new T.Vector3(...seat)
 return mesh(a).some(({geometry:g})=>mesh(b).some(({geometry:h})=>
  tree(g).bvhcast(tree(h),I,{intersectsTriangles:(s,t)=>
   crossing(s,t,null,witness)&&(!at||witness.start.distanceTo(at)<tolerance)})))
}
const B=[-.506,6.231,-2.484],A=[.985,6.217,-1.879]
const pressure=[-.506,5.717,-2.491],inlet=[1.207,6.217,-1.879]
const routes={
 wgSource:[['snail','wgActuator'],[[.369,5.357,-2.405],pressure]],
 actuatorLine:[['wgActuator','wgSolenoid'],[B,A]],
 wgReturn:[['wgSolenoid','suction'],[inlet,[1.764,6.229,-1.638]]]
}
// Both drawings 375031176 and 334971277 measure offset to the near
// edge, not the centre of the clip. Distances in the scene are in dm.
function clip([x,y,z],expected,max){
 const group=mesh('actuatorLine')
 const vertices=color=>group.find(m=>m.material.color.getHex()===color).geometry.attributes.position
 const band=vertices(0x939d94),rubber=vertices(0x191c1f)
 let edge=Infinity,samples=0,centre=0
 for(let i=0;i<band.count;i++){
  const radius=Math.hypot(x-band.getX(i),z-band.getZ(i))
  if(Math.abs(radius-.045)<1e-5)edge=Math.min(edge,band.getY(i))
 }
 // The tube tangent may tilt the opening slightly. Average opposite
 // points on its lip, excluding the duplicated seam vertex.
 for(let i=0;i<rubber.count;i+=17){
  if(Math.abs(rubber.getY(i)-y)>.01||Math.hypot(x-rubber.getX(i),z-rubber.getZ(i))>.04)continue
  for(let j=0;j<16;j++){centre+=rubber.getY(i+j);samples++}
 }
 assert.equal(samples,16,code+' hose lip')
 const mm=(edge-centre/samples)*100
 assert(mm>=1&&mm<=max&&Math.abs(mm-expected)<.01,code+' clip offset '+mm+' mm')
}
function checkInlet(){
 const intake=[...mesh('snail'),...mesh('suction')]
 const along=new T.Vector3(-1,0,0)
 // The first solid at the shaft must be the retaining hardware, never
 // a flat cap on the inlet or sleeve. Probe at a second radius around
 // the entire inlet to catch an annular obstruction near the blade tips.
 const sample=(r,theta)=>{
  const start=new T.Vector3(1.09,5.052+r*Math.cos(theta),-1.623+r*Math.sin(theta))
  return new T.Raycaster(start,along,0,.618).intersectObjects(intake,false)[0]?.point.x
 }
 assert(Math.abs(sample(0,0)-.743)<.001,code+' compressor fastener is hidden')
 const clear=Array.from({length:48},(_,i)=>sample(.202,i*Math.PI/24))
 assert(clear.every(x=>x>.477&&x<.669),code+' blocked compressor throat or missing backplate')
 const vanes=mesh('snail').filter(m=>m.material.color.getHex()===0xb2bbc4)
 assert.equal(vanes.length,1)
 // Read the separate leading edges at the two axial stations of the
 // impeller. Each edge runs from the hub to the inner shroud.
 const positions=vanes[0].geometry.attributes.position
 for(const [x,expected] of [[.663,22.5],[.509+.154*.68,22.5+5.5*.32**2.3]]){
  const tips=new Set()
  for(let i=0;i<positions.count;i++){
   if(Math.abs(positions.getX(i)-x)>.00001)continue
   const y=positions.getY(i)-5.052,z=positions.getZ(i)+1.623
   if(Math.abs(Math.hypot(y,z)*100-expected)>.009)continue
   tips.add(Math.round(Math.atan2(z,y)*3/Math.PI))
  }
  assert.equal(tips.size,6,code+' compressor leading edges at '+x)
 }
}
for(code of ['bk','gg']){
 checkInlet()
 assert.deepEqual(part('wgActuator').pressurePorts,[pressure,B])
 assert.deepEqual(part('wgSolenoid').airPorts,[A,inlet])
 for(const [key,[mates,seats]] of Object.entries(routes)){
  assert.deepEqual(part(key).connects,mates)
  assert.deepEqual(part(key).ends,seats)
  mates.forEach((k,i)=>assert(touches(key,k,seats[i]),code+' '+key+' at '+k))
 }
 for(const [a,b] of [['wgSource','wgSolenoid'],['actuatorLine','snail'],['wgReturn','wgActuator'],
  ['wgSource','actuatorLine'],['wgSource','wgReturn'],['wgReturn','actuatorLine']]){
  assert(!touches(a,b),code+' '+a+' crosses '+b)
 }
 assert(touches('wgActuator','snail',[-1.2,5.452,-1.89],.16))
 assert(touches('wgSolenoid','snail',[.455,5.513,-1.953],.12))
 clip(A,2,3)
 clip(B,2.5,4)
}
code='bk'
for(const [k,y,z] of [['washerFront',4.471,5.89],['washerRear',4.94,5.012]]){
 assert(touches(k,'washer',[-6.395,y,z],.18),k+' not seated')
 assert(!touches(k,'headR'))
 assert(!parts['gg_'+k])
}
assert(!touches('washerFront','washerRear'))
// The washer mounting ear must touch the apron. Reject contact elsewhere
// on either part even if one valid point on the ear is also present.
const ear=new T.Box3(new T.Vector3(-6.45,5.22,4.708),new T.Vector3(-6.34,5.599,4.902))
let intersections=0
for(const m of mesh('washer'))for(const n of mesh('aprons')){
 tree(m.geometry).bvhcast(tree(n.geometry),I,{intersectsTriangles:(s,t)=>{
  if(crossing(s,t,null,witness)){
   intersections++
   for(const point of [witness.start,witness.end])assert(ear.containsPoint(point),'BK washer touches apron outside mounting ear')
  }
  return false
 }})
}
assert(intersections>0,'BK washer mounting ear detached from apron')
assert(touches('hoodLatch','upperPanel',[0,7.069,6.745]))
assert(!touches('hoodLatch','hood'))
for(const x of [3.221,5.227])for(const z of [-3.233,-1.663]){
 assert(touches('batteryLid','battery',[x,7.941,z]),'tray hook at '+x+', '+z)
}
assert(!touches('batteryLid','bulkhead'))
assert(!touches('batteryLid','batteryLead'))
console.log('BK and GG boost control: open compressor inlets, 6+6 blade edges, 12 hose seats, four end clip offsets and both mounts per car. BK pump, latch and four cover seats checked. Static fit only.')
