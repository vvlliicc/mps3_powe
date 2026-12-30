// Geometry regressions on the assembled GG. Test actual triangle contacts at
// the fittings independently of the label and route graph. Contact cannot
// establish fluid passage, sealing, real fastener torque or operating fit.
'use strict'
const assert=require('node:assert/strict')
const path=require('node:path')
const bundle=require('esbuild').buildSync({
 stdin:{contents:`
  import './src/bl/family.js'
  import {finish} from './src/bl/kit.js'
  finish()
  export {T,models,parts} from './src/bl/kit.js'
  export {MeshBVH} from './src/lib/three-mesh-bvh.module.js'
 `,resolveDir:process.cwd()},
 alias:{three:path.resolve('src/lib/three.module.min.js')},
 bundle:true,platform:'node',format:'cjs',write:false
}).outputFiles[0].text
const mod={}
Function('module',bundle)(mod)
const {T,models,parts,MeshBVH}=mod.exports
const cross=require('./bl-triangles.cjs')(T)
const identity=new T.Matrix4(),cache=new Map()
const tree=g=>g.boundsTree??=new MeshBVH(g,{indirect:true,maxLeafSize:12})
const bounds=g=>{if(!g.boundingBox)g.computeBoundingBox();return g.boundingBox}
const part=id=>parts['gg_'+id]
function group(id){
 const p=part(id)
 assert.equal(p?.vehicle,'gg',id)
 return models[p.file].getObjectByName('gg_'+id).children
}
function contact(a,b){
 const key=[a,b].sort().join('/')
 if(cache.has(key))return cache.get(key)
 const hit=new T.Box3()
 for(const {geometry:g} of group(a))for(const {geometry:h} of group(b)){
  if(!bounds(g).intersectsBox(bounds(h)))continue
  tree(g).bvhcast(tree(h),identity,{intersectsTriangles:(s,t)=>{
   cross(s,t,hit)
   return false
  }})
 }
 cache.set(key,hit)
 return hit
}
function joint(a,b){
 const hit=contact(a,b)
 assert(!hit.isEmpty(),a+' misses '+b)
 return hit
}
function clear(a,b){
 assert(contact(a,b).isEmpty(),a+' crosses '+b)
}
function sequence(...ids){
 for(let i=1;i<ids.length;i++)joint(ids[i-1],ids[i])
}
function center(a,b){return joint(a,b).getCenter(new T.Vector3())}
const routes={
 heaterFeed:['heaterPorts','head'],heaterReturn:['heaterPorts','block'],
 heaterUpper:['heaterPorts','heaterCore'],heaterLower:['heaterPorts','heaterCore'],
 acLow:['acPorts','acCompressor'],acHigh:['acCompressor','condenser'],acLiquid:['condenser','acPorts'],
 acOutlet:['acPorts','acValve'],acInlet:['acPorts','acValve'],
 evapInlet:['acValve','evaporator'],evapOutlet:['acValve','evaporator'],
 clutchFeed:['master','clutchMaster'],clutchPipe:['clutchMaster','clutchSlave']
}
for(const [line,ends] of Object.entries(routes)){
 assert.deepEqual(part(line).connects,ends,line)
 for(const [i,host] of ends.entries()){
  const hit=joint(line,host)
  const end=new T.Vector3(...part(line).ends[i])
  assert(hit.distanceToPoint(end)<.115,line+' contact remote from '+host)
 }
}
// 607956994 shows two vertically stacked pipes above the horizontal pair.
// Assembly coordinates use 100 mm per unit. Order here is visual, not flow.
const lower=center('heaterLower','heaterPorts'),upper=center('heaterUpper','heaterPorts')
const lo=center('acOutlet','acPorts'),hi=center('acInlet','acPorts')
assert(upper.y>lower.y&&lower.y>Math.max(lo.y,hi.y))
assert(Math.abs(upper.x-lower.x)<.01&&Math.abs(lo.y-hi.y)<.01&&lo.x<hi.x)
assert(center('heaterFeed','heaterPorts').y<center('heaterReturn','heaterPorts').y)
assert(center('acLow','acPorts').x<center('acLiquid','acPorts').x)
for(const pair of [
 ['acPorts','heaterPorts'],['heaterFeed','heaterReturn'],['heaterUpper','heaterLower'],
 ['acLow','acLiquid'],['acInlet','acOutlet'],['evapInlet','evapOutlet'],
 ['heaterCore','evaporator'],['blowerMotor','acDucts'],['rearHeat','floor']
])clear(...pair)
for(const line of ['acInlet','acOutlet','heaterLower','heaterUpper'])clear(line,'bulkhead')
joint('acPorts','bulkhead')
joint('heaterPorts','bulkhead')
const faces=['acInlet','acOutlet','evapInlet','evapOutlet'].map(id=>joint(id,'acValve'))
for(let i=0;i<faces.length;i++)for(let j=0;j<i;j++)assert(!faces[i].intersectsBox(faces[j]),'shared valve seat')
sequence('blowerFilter','blower','acDucts','acCase','rearHeat')
sequence('blowerMotor','blower')
sequence('acDucts','acControls','acCase','acDrain')
clear('acDrain','floor')
sequence('heaterCore','acCase','evaporator','evapSensor')
assert(center('heaterCore','acCase').y>center('evaporator','acCase').y)
// 608042581: measure the two separate thermistor/clamp bases against the
// actual evaporator header edge. No service coordinates are read from labels.
const header=Math.min(...group('evaporator').map(m=>bounds(m.geometry).min.z))
const mounts=group('evapSensor').find(m=>m.material.color.getHex()===0x607476).geometry.attributes.position
const seats=[new T.Box3(),new T.Box3()]
for(let i=0;i<mounts.count;i++){
 const v=new T.Vector3().fromBufferAttribute(mounts,i)
 seats[Number(v.x>.38)].expandByPoint(v)
}
const mm=seats.map(b=>100*(b.getCenter(new T.Vector3()).z-header))
assert(mm[0]>=55&&mm[0]<=65&&mm[1]>=35&&mm[1]<=45,'608042581: '+mm)
sequence('fluidLevel','master','clutchFeed','clutchMaster','clutchPipe','clutchSlave','trans')
joint('clutchMaster','bulkhead')
// 213989385 shows an A/B socket. Check two separated conductors inside
// the moulding in addition to the switch housing touching the reservoir.
const terminals=group('fluidLevel').find(m=>m.material.color.getHex()===0x838688).geometry
const exposed=terminals.attributes.position,socket=bounds(terminals).getCenter(new T.Vector3())
const contacts=[new T.Box3(),new T.Box3()]
for(let i=0;i<exposed.count;i++){
 const p=new T.Vector3().fromBufferAttribute(exposed,i)
 contacts[Number(p.x>socket.x)].expandByPoint(p)
}
assert(contacts.every(c=>!c.isEmpty())&&contacts[0].max.x<contacts[1].min.x,'level switch contacts')
for(let i=0;i<terminals.index.count;i+=3){
 const sign=j=>exposed.getX(terminals.index.getX(i+j))>socket.x
 assert(sign(0)===sign(1)&&sign(1)===sign(2),'bridged level switch terminals')
}
for(const pipe of ['clutchPipe','clutchFeed']){
 for(const block of ['airbox','battery','trans','brakePipe1','brakePipe2'])clear(pipe,block)
}
assert(!joint('brakePipe1','master').intersectsBox(joint('brakePipe2','master')))
sequence('floor','seatCushion','seatArmrest','seatBackL')
for(const s of ['L','R']){
 const f='seatFrame'+s,b='seatBack'+s,c='seatCatch'+s
 sequence('floor',f,b,c,'seatPartition','seatSide'+s,'seatCushion',b)
 joint(c,f)
 clear(f,'rails')
 assert(center(c,f).x*(s==='L'?1:-1)>0)
}
clear('seatFrameL','seatFrameR')
for(const near of ['rails','fillPipe','evapVent'])clear('seatPartition',near)
clear('heaterReturn','heatLower')
clear('seatCushion','serviceCover')
clear('seatCushion','interior')
console.log('GG cabin and clutch:',Object.keys(routes).length,'runs,',cache.size,'mesh pairs. 608042581 offsets in mm:',mm.map(v=>+v.toFixed(3)))
