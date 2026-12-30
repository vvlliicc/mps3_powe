// US 2006 L3-TC. Static regressions on the finished GG meshes. Probe
// ranges below guard the model, not OEM tolerances, flow or continuity.
'use strict'
const assert=require('node:assert/strict')
const {mesh,part,parts,tree,T,crossing}=require('./gg-probe.cjs')
const id=new T.Matrix4(),witness=new T.Line3()
const V=a=>new T.Vector3(...a)
const up=[0,1,0],down=[0,-1,0],aft=[0,0,-1]
function ray(key,a,d){
 const r=new T.Raycaster(V(a),V(d).normalize())
 return r.intersectObjects(mesh(key),false)[0]?.distance??Infinity
}
function within(d,min,max,what){
 assert(d>min&&d<max,what+' measured '+(100*d).toFixed(2)+' mm')
}
// Intake removal 334911165 item 1, index 452131340. Follow the bore
// from under the overhang round the elbow and through the case wall.
// A cylinder or a dark disc placed over an uncut wall must fail.
for(const offset of [-.18,0,.18]){
 const x=4.782+offset
 within(ray('airbox',[x,6.44,5.768],down),1.1,1.25,'open neck')
 within(ray('airbox',[x,6.44,5.768],up),.19,.42,'scoop ceiling')
 within(ray('airbox',[x,5.339,5.314],aft),2,2.35,'inlet through housing')
}
for(const t of [.18,.47,.77]){
 const a=t*Math.PI/2
 const p=[4.782,5.88-.541*Math.cos(a),5.227+.541*Math.sin(a)]
 for(const s of [-1,1]){
  within(ray('airbox',p,[s,0,0]),.303,.32,'elbow side')
  within(ray('airbox',p,[0,-s*Math.cos(a),s*Math.sin(a)]),.303,.32,'elbow bend')
 }
}
within(ray('airbox',[4.244,5.339,5.48],aft),.4,.46,'wall beside inlet')
within(ray('airbox',[4.225,7.6,3.68],down),1.26,1.34,'MAF recess')
within(ray('airbox',[5.32,7.6,3.68],down),.28,.47,'raised lid')
for(const x of [3.937,5.795])within(ray('airbox',[x,6.24,5.53],aft),.28,.34,'spring catch')

// Battery removal 560084857 and key 560091148, 1–6. Top details and
// fuse-cover step from Mazda USA 2006_MAZDASPEED6-1, not part IDs.
for(const s of [-1,1])for(const i of [0,1,2]){
 const z=-2.221+(s>0?.212+.218*i:-.272-.321*i)
 within(ray('battery',[3.699,7.86,z],down),.245,.262,'exposed cell plug')
}
within(ray('battery',[3.32,8,-1.36],down),.125,.15,'positive boot')
within(ray('battery',[3.32,8,-3.088],down),.2,.239,'negative terminal')
within(ray('batteryBar',[4.13,8,-2.221],down),.35,.4,'pressed bridge')
within(ray('batteryBar',[3.068,8,-2.221],down),.15,.18,'tie rod')
const fixing=[5.78,8,-2.228]
within(ray('aprons',fixing,down)-ray('batteryBar',fixing,down),.13,.21,'exposed outer bolt')
for(const x of [5.55,5.654,5.73,5.89]){
 const a=[x,8,-2.221]
 assert(ray('batteryBar',a,down)<ray('aprons',a,down),'hold-down buried in wing at '+x)
}
within(ray('relayLid',[5.04,8,2.05],down),.38,.44,'fuse cover crown')
within(ray('relayLid',[6.19,8,2.05],down),.52,.57,'fuse cover step')

// Walk every installed GG group and require the exact contact set.
// Any cable crossing the shield far from its own seat fails even if
// the two component names would otherwise constitute a valid pair.
const expected={
 airbox:['suction','resonator'],maf:['mafLead','suction'],
 battery:['batteryLead','batteryEarth','starterSupply','batteryBar'],
 batteryBar:['battery','aprons'],relayLid:['relay'],batteryLead:['battery','relay']
}
const installed=Object.keys(parts).filter(k=>k.startsWith('gg_')&&!parts[k].sectionOnly&&parts[k].file==='body').map(k=>k.slice(3))
assert(installed.length>100)
const bounds=g=>{if(!g.boundingBox)g.computeBoundingBox();return g.boundingBox}
for(const [key,seats] of Object.entries(expected)){
 const hits=[]
 for(const mate of [...installed,'MPS']){
  if(key===mate)continue
  let hit=false
  const wire=key==='batteryLead'?key:key==='battery'?mate:null
  const other=wire===key?mate:key
  const endpoint=wire&&part(wire)?.connects?.indexOf(other)
  const center=typeof endpoint==='number'&&endpoint>=0?V(part(wire).ends[endpoint]):null
  for(const {geometry:g} of mesh(key))for(const {geometry:h} of mesh(mate)){
   if(!bounds(g).intersectsBox(bounds(h)))continue
   tree(g).bvhcast(tree(h),id,{intersectsTriangles:(s,t)=>{
    if(!crossing(s,t,null,witness))return false
    hit=true
    if(center)assert(witness.start.distanceTo(center)<.15,wire+' crosses '+other+' away from its seat')
    return !center
   }})
  }
  if(hit)hits.push(mate)
 }
 assert.deepEqual(hits.sort(),seats.sort(),key+' contact set')
}
console.log('GG air cleaner, elbow and intake opening, battery box, terminals and fuse lid. Six contact sets against '+(installed.length+1)+' installed groups. Static geometry only.')
