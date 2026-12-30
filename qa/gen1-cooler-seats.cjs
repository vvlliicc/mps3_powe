// Each Gen 1 upper tank has three modelled support assemblies. The drawings
// illustrate the attachment areas, not the dimensions of the lower feet.
'use strict'
const assert=require('node:assert/strict')
module.exports=({T,geom,shells,touch})=>{
 const bounds=g=>{if(!g.boundingBox)g.computeBoundingBox();return g.boundingBox}
 for(const car of ['bk','gg']){
  const cuts=k=>geom.get(car+'_'+k)
  const pieces=cuts('cooler').flatMap(shells)
  // Small shells below the core. Exclude the four broad corner flanges.
  const mounts=pieces.filter(g=>{
   const b=bounds(g),d=b.getSize(new T.Vector3())
   return b.max.y<7.5&&(b.min.y<7.18||Math.min(d.x,d.z)<.35)
  })
  const tanks=pieces.filter(g=>bounds(g).max.y>7.8&&bounds(g).min.y<7.25)
  const face=new T.MeshBasicMaterial({side:T.DoubleSide})
  const cam=cuts('camCover').map(g=>new T.Mesh(g,face))
  const head=cuts('head').map(g=>new T.Mesh(g,face))
  const down=new T.Vector3(0,-1,0)
  const pending=new Set(mounts)
  let count=0
  while(pending.size){
   const group=new Set([pending.values().next().value])
   for(const g of group){
    pending.delete(g)
    for(const h of pending)if(touch(g,h))group.add(h)
   }
   const tag=car+' cooler mount '+(++count)
   const stack=[...group]
   assert.equal(stack.length,8,tag+' open fastener stack')
   const feet=stack.filter(g=>bounds(g).max.y<7.21)
   assert.equal(feet.length,1,tag+' lower foot')
   assert(cuts('camCover').some(g=>touch(feet[0],g)),tag+' misses cam cover')
   // The centre AND each lower perimeter vertex must rest on the same
   // flat casting face. A cylinder buried in the cover also passes touch().
   const foot=feet[0],b=bounds(foot),v=foot.attributes.position
   const probes=[b.getCenter(new T.Vector3())]
   for(let i=0;i<v.count;i++)if(Math.abs(v.getY(i)-b.min.y)<1e-6){
    probes.push(new T.Vector3().fromBufferAttribute(v,i))
   }
   assert(probes.length>=17,tag+' missing footprint')
   for(const q of probes){
    const ray=new T.Raycaster(q.setY(8),down)
    const top=ray.intersectObjects(cam,false)[0]
    assert(top&&Math.abs(top.point.y-b.min.y)<1e-5,tag+' off cam cover face')
    const block=ray.intersectObjects(head,false)[0]
    assert(block&&block.point.y<b.min.y,tag+' intersects head')
   }
   assert(stack.some(g=>tanks.some(h=>touch(g,h))),tag+' misses end tank')
   assert(!stack.some(g=>cuts('icCover').some(h=>touch(g,h))),tag+' cuts guide or seal')
  }
  assert.equal(count,3,car+' cooler support count')
 }
}
