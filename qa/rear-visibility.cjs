// Run from repository root. Read-only. In-memory source assembly, no generated files.
const path=require('node:path'), es=require(path.resolve('node_modules/esbuild')), assert=require('node:assert/strict')
async function main(){
const js=(await es.build({stdin:{resolveDir:process.cwd(),contents:"export * from './src/bl/exportData.js';export {MeshBVH} from './src/lib/three-mesh-bvh.module.js'"},
 alias:{three:path.resolve('src/lib/three.module.min.js')},platform:'node',format:'cjs',bundle:true,write:false})).outputFiles[0].text
const bundle={};Function('module',js)(bundle)
const {T,MeshBVH,parts,models}=bundle.exports
const crossing=require(path.resolve('qa/bl-triangles.cjs'))(T)
const transform=new T.Matrix4(), group=id=>models[parts[id].file].getObjectByName(id)
const box=m=>m.geometry.boundingBox??(m.geometry.computeBoundingBox(),m.geometry.boundingBox)
const tree=m=>m.geometry.boundsTree??=new MeshBVH(m.geometry,{maxLeafSize:12})
function hit(a,b){
 if(!box(a).intersectsBox(box(b)))return null
 const bounds=new T.Box3()
 tree(a).bvhcast(tree(b),transform,{intersectsTriangles(t,u){crossing(t,u,bounds);return false}})
 if(bounds.isEmpty())return null
 return [...bounds.min,...bounds.max].map(x=>+(x*100).toFixed(2)).join(' ')
}
const stock=c=>Object.keys(parts).filter(id=> (c==='bl'?!parts[id].vehicle:parts[id].vehicle===c)
 &&!parts[id].alternative&&!(parts[id].serviceDetail&&parts[id].spare)&&!['ref2010','filter','downpipe'].includes(id))
const type=m=>m.material.name||m.material.color.getHexString()

let defects=0, tested=0, rays=0
function components(mesh,weld=false){
 const g=mesh.geometry,pts=g.attributes.position, idx=g.index.array
 const refs=Int32Array.from({length:pts.count},(_,i)=>i)
 // Rejoin the duplicated vertex rings of cylinders and the closing
 // edges of the folded tabs. The 0.001 mm grid is only for indexing.
 if(weld===true){
  const keys=new Map()
  for(let i=0;i<pts.count;i++){
   const key=[pts.getX(i),pts.getY(i),pts.getZ(i)].map(x=>Math.round(x*100000)).join(',')
   if(keys.has(key))refs[i]=keys.get(key)
   else keys.set(key,i)
  }
 }
 function find(i){while(refs[i]!==i){refs[i]=refs[refs[i]];i=refs[i]}return i}
 for(let i=0;i<idx.length;i+=3){
  const a=find(idx[i]);refs[find(idx[i+1])]=a;refs[find(idx[i+2])]=a
 }
 const groups=new Map()
 for(const i of idx){const root=find(i);if(!groups.has(root))groups.set(root,[]);groups.get(root).push(i)}
 return [...groups.values()].map(ids=>{
  const distinct=[...new Set(ids)],keys=new Map(distinct.map((x,i)=>[x,i]))
  const geo=new T.BufferGeometry().setIndex(ids.map(x=>keys.get(x)))
  for(const attr of ['position','uv']){
   const old=g.attributes[attr]
   geo.setAttribute(attr,new T.Float32BufferAttribute(distinct.flatMap(x=>[...old.array.subarray(x*old.itemSize,(x+1)*old.itemSize)]),old.itemSize))
  }
  return new T.Mesh(geo,mesh.material)
 })
}
const label=m=>m.parent.name+'/'+type(m)
const fmt=p=>p.toArray().map(x=>+(x*100).toFixed(1)).join(',')
const span=(obj,k)=>obj[k]=(obj[k]||0)+1
const ray=new T.Ray()
function nearest(meshes,limit){
 let who=null,dist=limit
 for(const m of meshes){
  if(!ray.intersectsBox(box(m)))continue
  const hit=tree(m).raycastFirst(ray,T.DoubleSide,0,dist)
  if(hit&&hit.distance<dist){who=m;dist=hit.distance}
 }
 return {who,dist}
}
let secondaryPerimeterHits=0,perimeterEdges=0,reflectors=0,cupRays=0
function edges(m){
 const g=m.geometry,ix=g.index.array,p=g.attributes.position
 const maps=new Map(),pts=Array.from({length:p.count},(_,i)=>new T.Vector3().fromBufferAttribute(p,i))
 for(let j=0;j<ix.length;j+=3)for(let k=0;k<3;k++){
  const a=pts[ix[j+k]],b=pts[ix[j+(k+1)%3]]
  const key=[a.toArray().join(','),b.toArray().join(',')].sort().join('|')
  if(!maps.has(key))maps.set(key,{a,b,n:0})
  maps.get(key).n++
 }
 return new Map([...maps].filter(([k,e])=>e.n===1))
}
function seating(cover,wall,name){
 const rim=edges(cover),seats=edges(wall)
 const border=[...rim.values()].map(({a,b})=>new T.Line3(a,b))
 const sample=new T.Line3(),q=new T.Vector3()
 const missed=[...rim.keys()].filter(k=>!seats.has(k))
 if(missed.length){console.log(name,'missing flange edges',missed.length);defects++}
 let internal=0
 tree(cover).bvhcast(tree(wall),transform,{intersectsTriangles(t,u){
   if(!crossing(t,u,null,sample))return false
   if(!border.some(e=>e.closestPointToPoint(sample.start,true,q).distanceToSquared(sample.start)<1e-14))internal++
   return false
 }})
 if(internal){console.log(name,internal,'flange crossings away from shared edges');defects++}
 perimeterEdges+=rim.size
}
function cups(lamp,covers,scene,s){
 const seats=lamp.children.filter(m=>/^Rear (primary|secondary) seat$/.test(type(m))).flatMap(components)
 const goal=lamp.name.startsWith('gg_')?4:lamp.name.startsWith('bk_')?3:2
 assert.equal(seats.length,goal,lamp.name+' reflector count')
 const internal=lamp.children.filter(m=>!m.material.transparent)
 for(const seat of seats) {
   const p=seat.geometry.attributes.position,uv=seat.geometry.attributes.uv
   const circle=[],center=new T.Vector3()
   let n=0
   for(let i=0;i<p.count;i++){
    const v=new T.Vector3().fromBufferAttribute(p,i)
    if(uv.getY(i)>.9){if(uv.getX(i)<1)circle.push(v)}
    else if(uv.getX(i)<1){center.add(v);n++}
   }
   center.multiplyScalar(1/n)
   const name=lamp.name+' '+type(seat)+' x='+Math.abs(center.x*100).toFixed(1)
   const issues={}
   let count=0,clear=0
   for(const eye of [new T.Vector3(0,9,-72),new T.Vector3(27*s,12,-65)]){
    for(const r of [.108,.327,.52])for(const edge of circle){
      const target=center.clone().lerp(edge,r)
      const d=eye.distanceTo(target)
      ray.set(eye,target.sub(eye).normalize())
      const glass=nearest(covers,d+.05),back=nearest(internal,d+.05)
      const other=nearest(scene,back.dist-.00001)
      count++
      if(other.who)span(issues,'blocked '+label(other.who))
      else if(!glass.who)span(issues,'no glass')
      else if(!back.who)span(issues,'no reflector')
      else if(back.dist<=glass.dist)span(issues,'before glass '+type(back.who))
      // Only the GG uses overlapping cups at this radius. The nearest
      // surface must be the forward cup in this same assembly.
      else if(lamp.name.startsWith('gg_')&&type(seat)==='Rear primary seat'&&type(back.who).startsWith('Rear secondary ')&&r>.5){secondaryPerimeterHits++;clear++}
      else if(!type(back.who).startsWith(type(seat).replace('seat','')))span(issues,'different '+type(back.who))
      else clear++
    }
   }
   cupRays+=count;reflectors++
   if(clear!==count){defects++;console.log(name,'visible',clear,'/',count,issues)}
   else if(process.env.DETAIL==='1')console.log(name,'visible',clear,'/',count)
 }
}

function checkCover(cover,other,lamp,outer,s,scene){
 const here=lamp.name+(outer?' outer':' inner')
 const contacts=[]
 seating(cover,lamp.children.find(m=>type(m)==='Rear lamp flange'),here)
 const internals=lamp.children.filter(m=>!m.material.transparent)
 for(const m of [...scene,...internals]){
  const p=hit(cover,m)
  if(p&&(m.parent!==lamp||type(m)!=='Rear lamp flange'))contacts.push([label(m),p])
 }
 if(hit(cover,other))contacts.push(['adjacent cover',hit(cover,other)])
 if(contacts.length){defects+=contacts.length;console.log(here,'intersections mm',contacts)}
 const g=cover.geometry, index=g.index.array, pos=g.attributes.position,uv=g.attributes.uv
 const tri=new T.Triangle(),mid=new T.Vector3(),out=new T.Vector3(),dir=new T.Vector3(s,0,-1)
 const views=[['normal',null],['rear',new T.Vector3(0,9,-72)],['3/4',new T.Vector3(27*s,12,-65)]]
 let flipped=0,worst=2,flipBounds=new T.Box3()
 for(const [view,eye] of views){
  let count=0,missed=0,rim=0
  const issues={},hits={},touched={}
  const record=(msg,n=0)=>{span(issues,msg);if(!hits[msg])hits[msg]=[fmt(mid),+n.toFixed(3)]}
  for(let i=0;i<index.length;i+=3){
   const a=index[i],b=index[i+1],c=index[i+2]
   tri.a.fromBufferAttribute(pos,a);tri.b.fromBufferAttribute(pos,b);tri.c.fromBufferAttribute(pos,c)
   if(tri.getArea()<1e-9)continue
   tri.getMidpoint(mid);tri.getNormal(out)
   out.multiplyScalar(-s)
   if(view==='normal'){
    const h=out.dot(dir)*Math.SQRT1_2
    worst=Math.min(worst,h)
    if(h<=0){flipped++;flipBounds.expandByPoint(mid)}
   }
   if(out.dot(dir)<0)continue
   const towards=eye?eye.clone().sub(mid).normalize():out
   if(out.dot(towards)<.05)continue
   ray.origin.copy(mid).addScaledVector(towards,eye?eye.distanceTo(mid):6)
   ray.direction.copy(towards).negate()
   const d=ray.origin.distanceTo(mid)
   const first=nearest([cover,other],d+.00001)
   if(first.who!==cover||first.dist<d-.00001)continue
   const inside=nearest(internals,d+6)
   // Grazing sightlines may leave the curved lens again before they reach the backing.
   const exit=tree(cover).raycastFirst(ray,T.DoubleSide,d+.0001,d+6)
   if(exit&&exit.distance<inside.dist)continue
   count++
   const ahead=nearest(scene,Math.min(d+.6,inside.dist)-.00001)
   const u=(uv.getX(a)+uv.getX(b)+uv.getX(c))/3,v=(uv.getY(a)+uv.getY(b)+uv.getY(c))/3
   const isRim=Math.min(u,1-u,v,1-v)<.03
   if(inside.who&&inside.dist<d-.00005)record('proud '+label(inside.who),(d-inside.dist)*100)
   if(!inside.who){missed++;if(!isRim)record('unbacked')}
   else span(touched,type(inside.who))
   if(ahead.who){
    if(isRim)rim++
    const what=ahead.dist<d?'exterior ':'behind '
    record(what+label(ahead.who)+(isRim?' rim':''),(d-ahead.dist)*100)
   }
  }
  assert(count>0||view!=='normal',here+' no sample')
  if(Object.keys(issues).length){defects++;console.log(here,view,'issues',issues,'sample x,y,z + signed protrusion mm',hits)}
  if(process.env.DETAIL==='1'&&view==='normal')console.log(here,'internal face visibility',touched)
  if(process.env.DETAIL==='1'||view==='normal')console.log(here,view,count,'samples,',missed,'no backing,',rim,'rim')
  rays+=count
 }
 if(flipped||process.env.DETAIL==='1')console.log(here,'flipped',flipped,'worst',+worst.toFixed(3),flipped?[fmt(flipBounds.min),fmt(flipBounds.max)]:null)
 if(flipped)defects++
 tested++
}
function checkRearHardware(code,lamp,scene){
 const id=lamp.name, count=code==='bk'?3:4
 const hardware=lamp.children.filter(m=>type(m).startsWith('Rear service '))
 const chunks=name=>hardware.filter(m=>type(m)==='Rear service '+name).flatMap(m=>components(m,true))
 const plugs=['plug','yellow plug','grey plug'].flatMap(chunks)
 const bed=lamp.children.find(m=>type(m)==='Rear lamp bed')
 const panel=group(code+'_bumperR'),onPanel=m=>panel.children.some(b=>hit(m,b))
 const matches=(a,list)=>list.filter(b=>hit(a,b)).length
 const toes=chunks('toe'),nuts=chunks('nut'),necks=chunks('neck'),sockets=chunks('socket'),contacts=chunks('terminal')
 for(const [items,n,kind] of [[plugs,count,'plugs'],[necks,count,'necks'],[sockets,count,'sockets'],
   [nuts,4,'nuts'],[toes,2,'folded toes'],[contacts,code==='gg'?9:id.endsWith('L')?5:7,'terminals']]){
  assert.equal(items.length,n,id+' '+kind)
 }
 for(const m of hardware){
  const allowPanel=['stud','washer','toe'].includes(type(m).slice(13))
  for(const other of scene){
   if(allowPanel&&other.parent===panel)continue
   const where=hit(m,other)
   assert(!where,label(m)+' vs '+label(other)+' at '+where)
  }
  for(const o of lamp.children.filter(x=>/^Rear (primary|secondary) /.test(type(x)))){
   assert(!hit(m,o),label(m)+' protrudes into '+type(o))
  }
 }
 const one=name=>hardware.find(m=>type(m)==='Rear service '+name)
 for(const m of necks)assert(hit(m,bed)&&hit(m,one('base')),id+' unsupported neck')
 for(const m of sockets)assert.equal(matches(m,plugs),1,id+' plug fit')
 for(const m of toes)assert(onPanel(m)&&hit(m,one('bracket')),id+' retainer not seated')
 for(const m of nuts)assert(hit(m,one('stud'))&&hit(m,one('washer')),id+' nut not seated')
 assert.equal(chunks('washer').filter(onPanel).length,2,id+' outer supports')
 const seals=hardware.filter(m=>type(m).startsWith('Rear service seal '))
 for(const m of contacts)assert(matches(m,seals)>0,id+' terminal without insulator')
 console.log(id,sockets.length,'sockets,',contacts.length,'terminals, 4 nuts, 2 folded retainers and 2 outer seats')
}
for(const code of ['bl','bk','gg']){
 const ids=stock(code),all=ids.flatMap(id=>group(id).children)
 for(const s of [1,-1]){
  const id=(code==='bl'?'':code+'_')+'tail'+(s===1?'L':'R'),lamp=group(id)
  const covers=lamp.children.filter(m=>m.material.transparent&&type(m)==='Rear lamp cover')
   .flatMap(components).sort((a,b)=>Math.abs(box(a).getCenter(new T.Vector3()).x)-Math.abs(box(b).getCenter(new T.Vector3()).x))
  assert.equal(covers.length,2,id+' expected two disconnected covers')
  // Keep every adjacent body and wiring mesh. Views and cover points lie behind the front axle.
  const scene=all.filter(m=>m.parent!==lamp&&box(m).min.z< -20)
  if(code!=='bl')checkRearHardware(code,lamp,scene)
  cups(lamp,covers,scene,s)
  for(const i of [0,1])checkCover(covers[i],covers[1-i],lamp,i===1,s,scene)
 }
}
// Preserve the present limit on apparent overlap in the GG photographs.
assert(secondaryPerimeterHits<=32,'GG forward cups conceal too much of the primary array')
console.log('total',tested,'covers',rays,'backed lens rays',perimeterEdges,'perimeter edges',reflectors,'reflectors',cupRays,'cup rays',secondaryPerimeterHits,'peripheral rays hitting adjacent secondary instead of primary',defects,'issues')
if(defects)process.exitCode=1
}
main().catch(e=>{console.error(e.message);process.exitCode=1})
