// Mesh checks for the two L3 turbo bays. Thresholds describe this display
// model. The service drawings do not specify these clearances.
'use strict'
const assert=require('node:assert/strict')
module.exports=({T,models,geom,shells,touch})=>{
 for(const car of ['bk','gg']){
  const bk=car==='bk',cx=bk?-.703:-.83,cz=bk?.925:.692
  const name=key=>car+'_'+key
  const cuts=key=>geom.get(name(key))
  const group=key=>models.body.getObjectByName(name(key))
  // One seated housing can conceal a detached seal or a floating handle.
  // Check each shell, including raised lettering and fasteners.
  for(const key of ['icCover','filler','dipstick','cooler',...(bk?['expansion']:[])]){
   const pieces=cuts(key).flatMap(shells)
   const seen=new Set([0])
   for(const a of seen)for(let b=0;b<pieces.length;b++){
    if(!seen.has(b)&&touch(pieces[a],pieces[b]))seen.add(b)
   }
   assert.equal(seen.size,pieces.length,name(key)+' loose shells')
  }
  for(const other of ['hood','filler','dipstick','boost','cold','servoLine','camCover']){
   assert(!cuts('icCover').some(g=>cuts(other).some(h=>touch(g,h))),name('icCover')+' hits '+other)
  }
  const V=(...a)=>new T.Vector3(...a)
  const ray=new T.Raycaster()
  function top(key,x,z){
   ray.set(V(x,10,z),V(0,-1,0))
   return ray.intersectObject(group(key),true)[0]?.point.y??-Infinity
  }
  let open=0,blocked=0
  // A real perforated guard, with the alloy face visible beneath it.
  for(let i=0;i<25;i++)for(let j=0;j<21;j++){
   const x=cx+2.987*(i/24-.5),z=cz+2.946*(j/20-.5)
   assert(top('cooler',x,z)>7.85,name('cooler')+' open matrix')
   const grille=top('icCover',x,z)
   if(grille===-Infinity)open++
   else{
    assert(grille>7.98&&grille<8.12,name('icCover')+' blocked grille')
    blocked++
   }
  }
  assert(open>165&&blocked>78,name('icCover')+' check lattice '+open+'/'+blocked)
  // A diamond grid can pass the open-area test yet miss the vertical links.
  // Probe a bridge and a window on alternate rows across the whole face.
  for(let i=0;i<20;i++){
   const z=cz+.161*(i-9.5)
   const x=cx+(i%2===0?-.5:0)*3.504/9
   assert(top('icCover',x,z)>8.05,name('icCover')+' missing web '+i)
   assert(top('icCover',x+3.504/18,z)===-Infinity,name('icCover')+' closed cell '+i)
  }
  if(bk){
   const x=-5.222
   for(let j=-5;j<=5;j++){
    const rib=x+j*.124
    // Use the local slope of the shoulder on both sides of the crest.
    const base=(top('expansion',rib-.042,2.88)+top('expansion',rib+.042,2.88))/2
    const relief=top('expansion',rib,2.88)-base
    assert(relief>.01&&relief<.04,'BK reservoir shoulder rib '+j+' relief '+relief)
   }
   for(const key of ['hood','acLow','acLiquid','psFeed','icCover']){
    assert(!cuts('expansion').some(g=>cuts(key).some(h=>touch(g,h))),'BK reservoir hits '+key)
   }
  }
  const nose=bk?4.887:4.996
  for(const s of [-1,1]){
   const x=cx+s*((bk?4.174:4.273)/2-.346),z=nose-.908
   const hole=top('icCover',x,z-.063),panel=top('icCover',x-.254*s,z-.063)
   assert(Number.isFinite(hole)&&panel-hole>.056,name('icCover')+' missing recess')
  }
  // Check the service points along the actual line of sight, not only
  // their bounding boxes. A closed bonnet is excluded from this view.
  const look=V(.001,1,bk?.557:.49).normalize()
  const eye=V(0,7.24,bk?2.06:2.14).addScaledVector(look,28.51)
  const subjects=['filler','dipstick','icCover','cooler','acLow','acLiquid','camCover','upperPanel','airbox','psBottle','expansion']
  const targets=subjects.map(group)
  function visible(key,p){
   ray.set(eye,p.clone().sub(eye).normalize())
   assert.equal(ray.intersectObjects(targets,true)[0]?.object.parent.name,name(key),'occluded '+name(key))
  }
  visible('filler',V(bk?-3.47:-3.646,bk?7.35:7.41,bk?.298:.074))
  const dx=bk?-2.457:-2.531,dz=bk?5.471:5.502
  for(const s of [-1,1])visible('dipstick',V(dx+s*.193,6.862,dz))
 }
}
