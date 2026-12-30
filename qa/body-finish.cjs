// BK, BL and GG, from the finished meshes in the viewer. These limits guard
// against rendering defects. They are not Mazda panel-gap specifications.
'use strict'
const assert=require('node:assert/strict')
const {models,parts,T}=require('../check.cjs')
const xyz=()=>new T.Vector3()
const node=id=>models.body.getObjectByName(id)
// Wheelbase-normalised landmarks from the three stock side elevations.
// Use the centre of the painted panel rather than the mast, gutter or
// spoiler. At the rear axle on the saloon the ray falls on the backlight.
for(const [code,roof,rear,wb,peak,fall] of [
 ['BK','bk_roof',null,26.4,[.60,.69],[.021,.035]],
 ['BL','roof',null,26.4,[.59,.67],[.025,.039]],
 ['GG','gg_roof','gg_glassRear',26.75,[.685,.76],[.03,.052]]
]){
 const panels=node(roof).children.filter(m=>m.material.isMeshPhysicalMaterial)
 if(rear)panels.push(...node(rear).children.filter(m=>m.material.transparent))
 const ray=new T.Raycaster(xyz(),new T.Vector3(0,-1,0),0,12)
 function height(t){
  ray.ray.origin.set(0,19,-wb*t)
  const hit=ray.intersectObjects(panels,false)[0]
  assert(hit,code+' missing roof surface at '+t)
  return hit.point.y
 }
 let crest=0,location=0
 for(let i=54;i<=81;i++){
  const y=height(i/100)
  if(y>crest){crest=y;location=i/100}
 }
 const drop=(crest-height(1))/wb
 assert(location>=peak[0]&&location<=peak[1],code+' crest at '+location)
 assert(drop>=fall[0]&&drop<=fall[1],code+' rear roof drop '+drop)
 if(code==='GG')assert((crest-height(.9))/wb<.02,'GG backlight starts too early')
 console.log(code,'roof peak at',Math.round(location*100),'% WB, rear axle drop',(drop*100).toFixed(2),'% WB')
}
// Compare the rear edge of each headlamp with the front axle in
// profile. The proportions are estimates from the stock side photos.
// One percentage point of wheelbase is a visual regression threshold.
for(const [code,light,hood,wheelbase,ratio,minSpan] of [
 ['BK','bk_head','bk_hood',26.4,.143,14.5],
 ['BL','light','hood',26.4,.070,14.0],
 ['GG','gg_head','gg_hood',26.75,.150,14.5]
]){
 const box=id=>new T.Box3().setFromObject(node(id))
 const panel=box(hood),span=panel.max.x-panel.min.x
 assert(span>minSpan&&span<15.4,code+' check bonnet width')
 const tips=['L','R'].map(side=>box(light+side).min.z/wheelbase)
 assert(Math.abs(tips[0]-tips[1])<.0001,code+' asymmetric headlamp sweep')
 assert(tips.every(n=>Math.abs(n-ratio)<.010),code+' check headlamp setback')
 console.log(code,'lamp to front axle', (tips[0]*100).toFixed(2),'% wheelbase, bonnet width',(100*span).toFixed(1),'mm')
}

// The nominal seams can pass even when the bumper beam breaks through
// the lamp or the inner rail shows through a door. Check the visible order
// on both sides, including the quarter where the rocker turns upwards.
function checkCover(cover,inside,from,dir){
 const ray=new T.Raycaster(new T.Vector3(...from),new T.Vector3(...dir),0,8)
 const face=ray.intersectObject(node(cover),true)[0]
 const inner=ray.intersectObject(node(inside),true)[0]
 const station=cover+' over '+inside+' at '+from.join(',')
 assert(face,station+' missing outer surface')
 assert(inner,station+' misses inner part')
 assert(face.distance<inner.distance,station+' exposes internal geometry')
}
for(const code of ['bk','gg'])for(const s of [-1,1]){
 const side=s>0?'L':'R'
 if(code==='gg'||s>0){
  // Trace the bore past the flared trim and the pipe joint. The wall
  // outside it must still exist, so deleting the pipe cannot pass.
  const exit=code+'_exit'+side,pipe=code+'_outPipe'+side
  const [x,y,z]=parts[exit].inlet
  for(let i=0;i<8;i++){
   const a=i*Math.PI/4,dx=Math.cos(a),dy=Math.sin(a)
   const through=new T.Raycaster(new T.Vector3(x+.222*dx,y+.222*dy,z-.32),new T.Vector3(0,0,1),0,.604)
   const wall=new T.Raycaster(new T.Vector3(x,y,z+.207),new T.Vector3(dx,dy,0),0,.353)
   assert.equal(through.intersectObjects([node(exit),node(pipe)],true).length,0,exit+' blocked outlet')
   const hit=wall.intersectObject(node(pipe),true)[0]
   assert(hit&&hit.distance>.286&&hit.distance<.321,pipe+' missing inner wall')
  }
 }
 for(const x of [5.54,5.7,5.9,6.03])for(const y of [2.98,3.34,3.61])
  checkCover(code+'_fog'+side,code+'_carrier',[s*x,y,12],[0,0,-1])
 for(const z of [-8,-11,-14,-19,-21])for(const y of [2.44,2.56,2.69])
  checkCover(code+'_door'+(z<-17?'R':'F')+side,code+'_rails',[s*12,y,z],[-s,0,0])
 // A missing liner shows the opposite painted quarter through the gap
 // above the tyre. Test a slight rearward viewing angle on both sides.
 for(const dz of [0,-.78,-1.44,-2]){
  const axle=code==='bk'?-26.4:-26.75
  const start=new T.Vector3(9*s,3.28+Math.sqrt(3.39**2-dz**2),axle+dz)
  const ray=new T.Raycaster(start,new T.Vector3(-s,-.055,-.219).normalize(),0,4)
  const hit=ray.intersectObject(node(code+'MPS'),true)[0]
  assert(hit&&hit.object.material.color.getHex()===0x06080b,code+' missing wheel housing at '+start.toArray())
 }
}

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
