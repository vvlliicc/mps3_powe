const {parts,models,bayLayout,T,coolingLinks}=require('./check.cjs')
const mesh=id=>models[parts[id].file].getObjectByName(id)
const files=new Map()
const lib=require("esbuild").buildSync({bundle:true,alias:{three:require("path").resolve('src/lib/three.module.min.js')},write:false,entryPoints:['src/lib/three-mesh-bvh.module.js'],platform:'node',format:'cjs'}).outputFiles[0].text
let out={};Function("module",lib)(out)
function clash(a,b){
 if(!new T.Box3().setFromObject(mesh(a)).intersectsBox(new T.Box3().setFromObject(mesh(b))))return false
 for(let m of mesh(a).children){
   if(!files.has(m))files.set(m,m.geometry.boundsTree??=new out.exports.MeshBVH(m.geometry,{maxLeafSize:12}))
   for(let n of mesh(b).children) {
    if(!new T.Box3().setFromObject(m).intersectsBox(new T.Box3().setFromObject(n)))continue
    n.geometry.boundsTree??=new out.exports.MeshBVH(n.geometry,{maxLeafSize:10})
    const pos=new T.Vector3(), e=new T.Line3();let count=0
    files.get(m).bvhcast(n.geometry.boundsTree,new T.Matrix4(),{intersectsTriangles(t,u){
      if(t.intersectsTriangle(u,e,true)){pos.add(e.start);count++}return false
    }})
    if(count)return pos.multiplyScalar(1/count).toArray().map(q=>q.toFixed(2)).join(',')
   }
 }
}
// The two shifter cables both pass through the bulkhead seal and
// retainer (ESI am3zzw00005940). Require all four seats plus the water bolt.
const contact=new Set()
const expected=new Set(['waterFeed/waterBolt','shiftCable/cableClip','selectCable/cableClip','shiftCable/cableBoot','selectCable/cableBoot'])
for(let {id,points} of coolingLinks){
 for(const k of new Set(bayLayout)){
 if(id===k||points.some(o=>o.part===k))continue
 const data=clash(id,k);if(data){if(expected.has(id+'/'+k))contact.add(id+'/'+k)
 else throw Error('Unexpected contact '+id+' '+k+' '+data)}
 }
}
require('node:assert/strict').deepEqual(contact,expected)
console.log('Bay clearance checks passed')

require('./check-family.cjs')
require('./qa/engine-check.cjs')
