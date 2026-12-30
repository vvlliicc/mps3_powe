// A conservative full-turn envelope over 65 mm of continuous +Y travel.
// This is a scene check, not a Mazda clearance specification or service procedure.
'use strict'
const assert=require('node:assert/strict')
module.exports=({T,models,parts,tree,touch,shells})=>{
 const bounds=g=>{if(!g.boundingBox)g.computeBoundingBox();return g.boundingBox}
 const meshes=k=>models[parts[k].file].getObjectByName(k).children.map(m=>m.geometry)
 for(const car of ['bk','gg']){
  const id=car+'_filler'
  const pieces=meshes(id).flatMap(shells)
  // Find the cap barrel by its proportions so moving the assembly is safe.
  const barrels=pieces.filter(g=>{
   const d=bounds(g).getSize(new T.Vector3())
   return d.x>.59&&d.z>.59&&d.y>.16&&d.y<.23
  })
  assert.equal(barrels.length,1,id+' cap barrel')
  const {x,y,z}=bounds(barrels[0]).getCenter(new T.Vector3())
  const cap=pieces.filter(g=>bounds(g).max.y>y)
  assert.equal(pieces.length-cap.length,2,id+' fixed neck and collar')
  let r=0,lo=Infinity,hi=-Infinity
  for(const g of cap){
   const b=bounds(g),p=g.attributes.position
   lo=Math.min(lo,b.min.y)
   hi=Math.max(hi,b.max.y)
   for(let i=0;i<p.count;i++)r=Math.max(r,Math.hypot(p.getX(i)-x,p.getZ(i)-z))
  }
  hi+=.65
  // Circumscribe, so no angle of a grip rib slips between polygon facets.
  const segments=96,R=r/Math.cos(Math.PI/segments)
  const sweep=new T.CylinderGeometry(R,R,hi-lo,segments).translate(x,(hi+lo)/2,z)
  const inside=v=>v.y>=lo&&v.y<=hi&&(v.x-x)**2+(v.z-z)**2<=r*r
  for(const [k,p] of Object.entries(parts)){
   if(p.vehicle!==car||p.sectionOnly||p.key==='hood'||k===id)continue
   for(const g of meshes(k)){
    if(!bounds(sweep).intersectsBox(bounds(g)))continue
    // Detect crossings and any small obstacle wholly inside the envelope.
    const enclosed=tree(g).shapecast({
     intersectsBounds:b=>bounds(sweep).intersectsBox(b),
     intersectsTriangle:t=>inside(t.a)||inside(t.b)||inside(t.c)
    })
    assert(!enclosed&&!touch(sweep,g),id+' +Y cap lift blocked by '+k)
   }
  }
 }
}
