// BK and GG, from the finished meshes in the viewer. These limits guard
// against rendering defects. They are not Mazda panel-gap specifications.
'use strict'
const assert=require('node:assert/strict')
const {models,T}=require('../check.cjs')
const xyz=()=>new T.Vector3()
const node=id=>models.body.getObjectByName(id)

// The exporter batches tubes by material. Each independent tube restarts
// its UVs at (0,0). Average each ring, omitting its repeated last vertex.
function traces(id,colour){
 const traces=[]
 for(const {geometry,material} of node(id).children){
  if(material.color.getHex()!==colour)continue
  const {position:p,uv}=geometry.attributes
  let trace
  for(let i=0;i<p.count;i++){
   if(uv.getY(i)===0){
    if(uv.getX(i)===0)traces.push(trace=[])
    let j=i
    const v=xyz()
    for(;j<p.count&&uv.getX(j)===uv.getX(i)&&uv.getY(j)<1;j++)
     v.add(xyz().fromBufferAttribute(p,j))
    assert(j>i+2&&uv.getY(j)===1,id+' invalid tube ring')
    trace.push(v.divideScalar(j-i))
    i=j
   }
  }
 }
 return traces
}
function distanceToPath(p,paths){
 let mm=Infinity
 const segment=new T.Line3(),q=xyz()
 for(const path of paths)for(let i=1;i<path.length;i++){
  segment.set(path[i-1],path[i])
  mm=Math.min(mm,100*p.distanceTo(segment.closestPointToPoint(p,true,q)))
 }
 return mm
}

for(const code of ['bk','gg']){
 for(const dir of [1,-1]){
  const front=dir>0,id=code+(front?'_bumperF':'_bumperR')
  const lines=traces(id,0x06080b)
  const paint=node(code+'MPS').children.filter(m=>m.material.isMeshPhysicalMaterial)
  for(const s of [-1,1]){
   const lamp=code+(front?'_head':'_tail')+(s>0?'L':'R')
   const candidates=lines.filter(line=>line.every(p=>s*p.x>7.5&&p.y>5))
   assert.equal(candidates.length,1,lamp+' contiguous outer bumper joint')
   const path=candidates[0],arch=path[0],tip=path.at(-1)
   const miss=distanceToPath(tip,traces(lamp,0x101216))
   const axle=front?0:code==='bk'?-26.4:-26.75
   const radius=code==='bk'?3.54:3.56
   const radial=100*Math.abs(Math.hypot(arch.z-axle,arch.y-3.28)-radius)
   let bend=0,prev,standOff=0
   for(let i=1;i<path.length;i++){
    const d=xyz().subVectors(path[i],path[i-1])
    assert(d.z*dir>0,lamp+' reversed stroke')
    // On the first 40 mm of flare the seam needs to meet the actual
    // triangulated paint, even between the arch's longitudinal stations.
    const p=path[i]
    if(Math.abs(p.z-arch.z)<.4){
     const ray=new T.Raycaster(new T.Vector3(s*10,p.y,p.z),new T.Vector3(-s,0,0),0,3)
     const hit=ray.intersectObjects(paint)[0]
     assert(hit,lamp+' missing arch skin')
     standOff=Math.max(standOff,100*Math.abs(hit.point.x-p.x))
    }
    // In side view the line should turn smoothly. X follows the stamped
    // arch lip which deliberately has a sharp return in cross-section.
    d.x=0
    if(prev)bend=Math.max(bend,prev.angleTo(d)*180/Math.PI)
    prev=d
   }
   console.log(lamp,'seal offset mm',miss.toFixed(3),'arch offset mm',radial.toFixed(3),'flare offset mm',standOff.toFixed(3),'max turn °',bend.toFixed(2))
   assert(miss<1,lamp+' gap at lamp seal')
   assert(radial<.01,lamp+' off arch')
   assert(standOff<1.7,lamp+' seam off paint') // 1.7 mm seam radius
   assert(bend<5,lamp+' sharp turn')
  }
 }
}
