// BL A26M-R. The static mesh can expose gross alignment and thickness
// errors. A dial gauge, applied load and actual material wear are absent.
const assert=require('node:assert/strict')
const path=require('node:path'),fs=require('node:fs')
const {models,parts}=require('../check.cjs')
const sources=fs.readFileSync(path.join(__dirname,'esi-standards.csv'),'utf8')
const limits={
  '0510008008c4':{'Pressure face flatness limit':.3,'Finger height spread limit':1},
  '0510008009c4':{'Minimum lining over rivet':.3,'Disc runout ceiling':.7}
}
for(const [article,values] of Object.entries(limits))
 for(const [label,mm] of Object.entries(values))
  assert(sources.includes(','+label+','+mm.toFixed(1)+' mm,id'+article+','),label+' source mismatch')

const eps=.0001 // mm of Float32 rounding
// Separate cast, friction, rivet and spring surfaces by material, then use
// indexed coordinates in mm. The crank pilot defines the common axis.
function mesh(id,material) {
 const node=models[parts[id].file].getObjectByName(id)
 const matches=node.children.filter(m=>m.material.color.getHexString()===material)
 assert.equal(matches.length,1,id+' review the material selector')
 const g=matches[0].geometry, xyz=g.attributes.position
 return Array.from(new Set(g.index.array),i=>({x:xyz.getX(i)*100,y:xyz.getY(i)*100,z:xyz.getZ(i)*100}))
}
function extrema(v,key='x'){
 assert(v.length>0,'Missing measurement surface')
 const a=v.map(o=>o[key])
 return [Math.min(...a),Math.max(...a)]
}
function span(v) {const [lo,hi]=extrema(v);return hi-lo}
const pilot=mesh('pilotBearing','51535a')
const centre=k=>extrema(pilot,k).reduce((a,b)=>a+b)/2
const y=centre('y'),z=centre('z')
function radial(id,material,min,max) {
 return mesh(id,material).filter(p=>{
  p.r=Math.hypot(p.y-y,p.z-z)
  return p.r>min&&p.r<max
 })
}
function sections(points,n) {
 const set=Array.from({length:n},()=>[])
 for(const p of points){
  const i=Math.round(Math.atan2(p.z-z,p.y-y)*n/(2*Math.PI))
  set[(i+n)%n].push(p)
 }
 assert(set.every(v=>v.length>0),'Unresolved angular station')
 return set
}
// The annular linings have two exposed faces. Inspect both boundaries at
// 48 angular stations. The two inner backing faces are not wear datums.
const lining=radial('clutchDisc','4e4845',70,125)
const stations=sections(lining,48)
const low=[],high=[]
for(const station of stations){
 const s=station.slice().sort((a,b)=>a.x-b.x)
 const faces=s.filter((p,i)=>!i||p.x-s[i-1].x>eps)
 assert.equal(faces.length,4,'Review lining interfaces')
 low.push(faces[0])
 high.push(faces[3])
}
const runout=Math.max(span(low),span(high))
assert(runout<=limits['0510008009c4']['Disc runout ceiling']+eps,'Static disc deviation '+runout)
// The two exposed faces must stand proud of all twelve rivet ends.
const rivets=sections(radial('clutchDisc','a5824e',100,110),12)
const remaining=rivets.flatMap((head,i)=>{
 const [inner,outer]=extrema(head)
 return [inner-low[4*i].x,high[4*i].x-outer]
})
assert(Math.min(...remaining)>=limits['0510008009c4']['Minimum lining over rivet']-eps,'Lining below a rivet')
// The cast annulus and the spring tips are distinct surfaces of the cover.
const annulus=radial('pressurePlate','8e928d',74,125)
const [front,back]=extrema(annulus)
const face=annulus.filter(v=>v.x<(front+back)/2)
sections(face,48)
const flat=span(face)
assert(flat<=limits['0510008008c4']['Pressure face flatness limit']+eps,'Pressure plate deviation '+flat)
const tips=radial('pressurePlate','51535a',30,32)
sections(tips,18)
const spread=span(tips)
assert(spread<=limits['0510008008c4']['Finger height spread limit']+eps,'Diaphragm spread '+spread)
// A separate assembled-pose check. Zero here denotes contact by design.
// No factory running clearance is inferred from this check.
const flywheel=radial('flywheel','a2a4a4',72,130)
const collar=mesh('releaseBearing','e3e6e7')
const [collarFace]=extrema(collar)
const contacts=[
 ['Flywheel to disc',extrema(low)[0]-extrema(flywheel)[1]],
 ['Disc to pressure plate',front-extrema(high)[1]],
 ['Spring tips to collar',collarFace-extrema(tips)[1]]
]
for(const [joint,delta] of contacts)assert(Math.abs(delta)<eps,joint+' axial mismatch '+delta+' mm')
console.log('BL static clutch in mm',{liningMin:Math.min(...remaining),liningMax:Math.max(...remaining),
 runout,flat,spread,contacts})
