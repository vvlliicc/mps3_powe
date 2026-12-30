// Run from repository root. Read-only. In-memory source assembly, no generated files.
const path=require('node:path'), es=require(path.resolve('node_modules/esbuild')), assert=require('node:assert/strict')
async function main(){
const js=(await es.build({stdin:{resolveDir:process.cwd(),contents:"export * from './src/bl/exportData.js';export {MeshBVH} from './src/lib/three-mesh-bvh.module.js'"},
 alias:{three:path.resolve('src/lib/three.module.min.js')},platform:'node',format:'cjs',bundle:true,write:false})).outputFiles[0].text
const bundle={};Function('module',js)(bundle)
const {T,MeshBVH,parts,models,strands}=bundle.exports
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
const mark=m=>type(m).replace(/^(?:(?:BK|GG) rear |Rear service )/,'')
// Independent connector-view and current-path references, ordered inner to outer.
// US 5-door LED: 0918-3, -5, -6, -7. No US 602 assignment to the red LH insert.
// US Sport Sedan L3 with TC: 0918-3b, -5a, -6, -7a. G/Y is brake. LG/B is position.
const diagrams={
 bk:{
  L:[['504',[null,'B','L']],['303',[null,'B','R/O','O/W']]],
  R:[['603',['B','G/O']],['505',[null,'B','L/R']],['304',[null,'B','R/G','O']]]
 },
 gg:{
  L:[['308',[null,'LG/B','B']],['601',['B','R/Y']],['501',['B','G/O']],['301',['G/Y','LG/B','B']]],
  R:[['309',[null,'LG/B','B']],['602',['B','R/Y']],['502',['B','G/W']],['302',['G/Y','LG/B','B']]]
 }
}
const paint={B:0x171923,G:0x339057,LG:0x89c865,Y:0xf5c62b,L:0x1a65bb,R:0xb22a23,O:0xe78928,W:0xdad7c8}
for(const car of ['bk','gg'])for(const side of ['L','R']){
 const bk=car==='bk',id=car+'_tail'+side,g=group(id),prefix=car.toUpperCase()+' rear '
 const expected=diagrams[car][side]
 const actual=parts[id].lampPlugs.filter(x=>x.number).map(x=>[x.number.slice(-3),x.row])
 assert.deepEqual(actual,expected,id+' incorrect lamp location or terminal order')
 for(const [k,row] of expected){
  const spec=parts[id].lampPlugs.find(p=>p.number==='0918-'+k)
  const lid=['308','309','601','602','603'].includes(k)
  assert.equal(spec.system,lid?'Rear No.2 harness R2 via C-'+(bk?'22':'21'):'Rear harness R')
  if(!bk)assert.equal(spec.ground,'G14')
  else if(lid)assert.equal(spec.ground,'G15')
  else if(side==='L')assert.equal(spec.ground,'G13')
  else assert.match(spec.ground,/^G12 *\/ *G13\b/)
  if(k[0]==='3'){
   assert.equal(spec.stop,bk?row[2]:row[0]||undefined)
   assert.equal(spec.tails,bk?row[3]:row[1])
   assert.deepEqual([...spec.circuits].sort(),bk?['0918-3','0918-7']:lid?['0918-3b']:['0918-3b','0918-7a'])
  }else if(k[0]==='5'){
   assert.equal(spec.turn,row.at(-1))
   assert.deepEqual(spec.circuits,[bk?'0918-5':'0918-5a'])
  }else {
   assert.equal(spec.reverse,row[1])
   assert.deepEqual(spec.circuits,['0918-6'])
  }
 }
 const leads=g.children.filter(m=>type(m).startsWith(prefix+'0918-')&&!type(m).endsWith(' stripe'))
 const looms=g.children.filter(m=>/^(?:GG|BK) rear (loom |tape )/.test(type(m))).flatMap(m=>components(m,true))
 const shell=group(car+'_bumperR').children.find(m=>m.material.isMeshPhysicalMaterial)
 const seats=looms.filter(m=>hit(m,shell))
 assert(seats.every(m=>mark(m)==='loom sleeve'),id+' unexpected body contact')
 assert.equal(seats.length,bk&&side==='L'?1:2,id+' incorrect body mount count')
 const pins=components(g.children.find(m=>mark(m)==='terminal'),true)
 const insulations=g.children.filter(m=>type(m).startsWith('Rear service seal '))
 for(const m of pins)assert(insulations.some(v=>hit(m,v)),id+' terminal without insulator')
 const graph=[...leads,...looms,...pins]
 // Connected surfaces inside an R / R2 sleeve do not prove electrical continuity.
 const adj=new Map(graph.map(m=>[m,[]]))
 for(const [i,a] of graph.entries())for(const b of graph.slice(i+1))if(hit(a,b)){
  adj.get(a).push(b);adj.get(b).push(a)
 }
 const reached=from=>{
  const seen=new Set([from])
  for(const m of seen)for(const k of adj.get(m))seen.add(k)
  return seen
 }
 const order=side==='L'?[...expected]:[...expected].reverse()
 const centre=pin=>box(pin).getCenter(new T.Vector3())
 const sorted=pins.sort((a,b)=>centre(a).x-centre(b).x)
 const expectedLeads=order.flatMap(([n,row])=>row.filter(Boolean).map(k=>'0918-'+n+' '+k))
 assert.deepEqual(leads.map(mark).sort(),[...expectedLeads].sort())
 assert.equal(sorted.length,expectedLeads.length)
 for(const [i,pin] of sorted.entries()){
  const match=adj.get(pin).filter(m=>leads.includes(m))
  assert.deepEqual(match.map(mark),[expectedLeads[i]],id+' incorrect wire to terminal contact')
  const dest=seats.filter(m=>reached(pin).has(m))
  assert.equal(dest.length,1,id+' wire '+expectedLeads[i]+' disconnected or shorted across R and R2')
  assert.equal(Math.abs(centre(dest[0]).x)<5.8,/-(30[89]|60[123]) /.test(expectedLeads[i]),id+' wrong harness')
 }
 const other=stock(car).filter(k=>k!==id).flatMap(k=>group(k).children)
 // Work from contact topology rather than trusting merged material counts.
 // BK 1088218696/1088225127, GG 770757445/770786954. Approximate section
 // fit only: toe, washer and stud intentionally enter the shell at a seat.
 const service=g.children.filter(m=>type(m).startsWith('Rear service '))
 const bed=g.children.find(m=>type(m)==='Rear lamp bed')
 for(const m of service){
  const k=mark(m)
  for(const n of g.children)if(!service.includes(n)&&!type(n).startsWith(prefix)){
   if(n===bed&&['neck','stud'].includes(k))continue
   assert(!hit(m,n),id+' '+k+' through '+mark(n))
  }
  for(const n of other){
   if(n===shell&&['toe','washer','stud'].includes(k))continue
   assert(!hit(m,n),id+' '+k+' through '+label(n))
  }
 }
 const by=k=>service.filter(m=>mark(m)===k).flatMap(m=>components(m,true))
 const necks=by('neck'),bases=by('base'),seals=by('gasket'),sockets=by('socket')
 const plugs=[...by('plug'),...by('grey plug'),...by('yellow plug')]
 const insulators=by('insulator'),tangs=by('latch')
 const studs=by('stud'),nuts=by('nut'),washers=by('washer'),tabs=by('bracket'),toes=by('toe')
 const one=(m,options,what)=>{
  const t=options.filter(n=>hit(m,n))
  assert.equal(t.length,1,id+' '+mark(m)+' to '+what)
  return t[0]
 }
 for(const arr of [necks,seals,sockets,plugs,insulators])assert.equal(arr.length,bk?3:4,id+' missing socket section')
 for(const neck of necks){
  assert(hit(neck,bed),id+' open neck')
  const base=one(neck,bases,'base')
  const gasket=one(base,seals,'gasket')
  const socket=one(gasket,sockets,'socket')
  assert(hit(socket,base),id+' unseated socket')
  const plug=one(socket,plugs,'plug')
  assert(tangs.some(k=>hit(k,plug)&&hit(k,socket)),id+' missing tang')
  one(plug,insulators,'insulator')
 }
 assert.equal(nuts.length,4,id+' expected two nuts per housing')
 assert.equal(toes.length,2,id+' expected upper and lower lid tabs')
 for(const n of nuts){
  const stud=one(n,studs.filter(k=>hit(k,bed)),'housing stud')
  assert(hit(stud,shell),id+' stud through empty space')
  const washer=one(n,washers,'washer')
  assert(hit(washer,stud),id+' loose washer')
  if(Math.abs(centre(n).x)<5.8){
   const tab=one(n,tabs,'inner retainer')
   const lip=one(tab,tabs.filter(t=>t!==tab),'fold')
   const toe=one(lip,toes,'toe')
   assert(hit(toe,shell),id+' unseated toe')
  }else{
   const spacer=one(stud,washers.filter(w=>hit(w,shell)),'outer spacer')
   assert(hit(spacer,washer),id+' unseated spacer')
  }
 }
 console.log(id,necks.length,'socket stacks, 4 seated fasteners, 2 lid tabs')
 const permitted=/^Rear service (terminal|seal )/
 for(const m of g.children.filter(m=>type(m).startsWith(prefix))){
  for(const k of other)if(k!==shell||mark(m)!=='loom sleeve')assert(!hit(m,k),id+' '+mark(m)+' clips '+label(k))
  for(const k of g.children)if(!type(k).startsWith(prefix)&&!permitted.test(type(k)))assert(!hit(m,k),id+' '+mark(m)+' clips '+mark(k))
 }
 const strands=g.children.filter(m=>type(m).startsWith(prefix+'0918-'))
 for(const a of strands)for(const m of looms){
  if(mark(m)!=='tape edge')assert(!hit(a,m),id+' emerging wire '+mark(a)+' through '+mark(m))
 }
 for(const a of leads){
  const stripe=strands.filter(b=>mark(b)===mark(a)+' stripe')
  assert.equal(stripe.length,Number(mark(a).includes('/')),id+' missing tracer')
  const colour=mark(a).split(' ')[1].split('/')
  assert.equal(a.material.color.getHex(),paint[colour[0]],id+' incorrect base colour')
  if(stripe.length)assert.equal(stripe[0].material.color.getHex(),paint[colour[1]],id+' incorrect tracer')
 }
 for(const [i,a] of strands.entries())for(const b of strands.slice(i+1)){
  if(mark(a).replace(' stripe','')===mark(b).replace(' stripe',''))continue
  assert(!hit(a,b),id+' wire crossing '+mark(a)+' / '+mark(b))
 }
 console.log(id,pins.length,'ordered pin contacts,',seats.length,'seated loom branches, no unintended panel contacts')
}
// US MY2013 wiring system, 0918-3, 5b, 6b and 7. Check the face
// independently of rearSocket(). A group-level hit can hide an adjacent
// contact or a wire that enters the wrong end of the lamp.
function checkBLTerminals(){
 const point=(id,n)=>new T.Vector3(...strands[id].at(n))
 const near=(a,b,p,r)=>{
  const hits=new T.Box3(),q=new T.Vector3()
  if(!box(a).intersectsBox(box(b))||box(b).distanceToPoint(p)>r)return hits
  tree(a).bvhcast(tree(b),transform,{intersectsTriangles(u,v){
   if(u.closestPointToPoint(p,q).distanceTo(p)<=r&&v.closestPointToPoint(p,q).distanceTo(p)<=r)crossing(u,v,hits)
   return false
  }})
  return hits
 }
 const expected=new Set(['wire_brake_1AB',...['21','29','StopF23','HatchBond','RearBond','BackupSwitch','ReverseBcm'].map(k=>'wire_sys'+k)])
 for(const s of ['L','R']){
  const id='tail'+s,left=s==='L'
  const brass=group(id).children.find(m=>m.material.color.getHexString()==='b99e58')
  const rows=[
   ['stop',left?'301':'302',[null,'B','G','O'],['StopGround'+s,'Stop'+s,'Tail'+s]],
   ['turn',left?'504':'505',[null,'B',left?'GY':'Y'],['TurnGround'+s,left?'29':'21']],
   ['reverse',left?'602':'603',['B','W/R'],['ReGround'+s,'Reverse'+s]]
  ]
  for(const [kind,num,row,leads] of rows){
   const plug=parts[id].lampPlugs.find(p=>p.role===kind)
   assert.equal(plug.number,'0918-'+num)
   assert.deepEqual(plug.row,row)
   let last
   for(const [j,key] of leads.entries()){
    const w='wire_sys'+key,m=parts[w],p=point(w,m.ends[0]===id?0:-1)
    expected.add(w)
    assert.equal(m.colors.map(c=>c.slice(2)).join('/'),row.filter(Boolean)[j],w+' wire colour')
    if(last!==undefined)assert(Math.abs(p.x-last-.059)<1e-5,w+' reversed order')
    last=p.x
    const metal=new T.Box3()
    for(const a of group(w).children){
     metal.union(near(a,brass,p,.089))
     for(const k of leads)if(k!==key)for(const b of group('wire_sys'+k).children){
      assert(near(a,b,p,.089).isEmpty(),w+' crosses '+k+' at lamp')
     }
    }
    assert(!metal.isEmpty()&&metal.min.x>=p.x-.0295&&metal.max.x<=p.x+.0295,w+' wrong terminal')
   }
  }
 }
 for(const id of expected)for(const [i,host] of parts[id].ends.entries()){
  const p=point(id,i?-1:0)
  assert(group(id).children.some(a=>group(host).children.some(b=>!near(a,b,p,.4).isEmpty())),id+' open at '+host)
 }
 assert(point('wire_sysBackupSwitch',-1).distanceTo(point('wire_sysReverseBcm',0))>.06,'Y and W must be separate')
 assert(point('wire_sysStopL',0).equals(point('wire_brake_1AB',-1)),'unshared stop signal')
 assert(point('wire_sysStopL',0).distanceTo(point('wire_sysStopF23',-1))>.05,'G and LG bridged')
 console.log('BL ·',expected.size*2,'local wire ends, 14 lamp contacts, 6 ordered plugs')
}
checkBLTerminals()
for(const code of ['bl','bk','gg']){
 const ids=stock(code),all=ids.flatMap(id=>group(id).children)
 for(const s of [1,-1]){
  const id=(code==='bl'?'':code+'_')+'tail'+(s===1?'L':'R'),lamp=group(id)
  const covers=lamp.children.filter(m=>m.material.transparent&&type(m)==='Rear lamp cover')
   .flatMap(components).sort((a,b)=>Math.abs(box(a).getCenter(new T.Vector3()).x)-Math.abs(box(b).getCenter(new T.Vector3()).x))
  assert.equal(covers.length,2,id+' expected two disconnected covers')
  // Keep every adjacent body and wiring mesh. Views and cover points lie behind the front axle.
  const scene=all.filter(m=>m.parent!==lamp&&box(m).min.z< -20)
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
