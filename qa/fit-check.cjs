// Run from the repository root after building the scene. No network required.
// Independent mesh test. Model units are 100 mm. This threshold resolves
// numerical noise and is not a Mazda assembly tolerance.
'use strict'
const {parts,models,T}=require('../check.cjs')
const assert=require('node:assert/strict')
const eps=0.01
const v=()=>new T.Vector3()
const p=v(),q=v(),r=v(),u=v(),w=v(),b=v(),d=v(),ray=new T.Ray()
const A=new T.Triangle(),B=new T.Triangle()
let witness=null
function cut(a,z,t){
 d.subVectors(z,a)
 const n=d.length()
 if(n===0)return false
 ray.set(a,d.multiplyScalar(1/n))
 // A ray nearly parallel to a triangle plane can produce a spurious
 // t=0 hit even when the mirrored ferrule lies on the opposite wheel.
 // Require the point to belong to the closed triangle in world space.
 const hit=ray.intersectTriangle(t.a,t.b,t.c,false,p)!==null &&
   a.distanceToSquared(p)<=n*n+1e-12 && t.closestPointToPoint(p,q).distanceToSquared(p)<=1e-16
 if(hit)witness=p.toArray().map(value=>Math.round(value*1000)/10)
 return hit
}
function edge(a,a2,f,f2){
 // Minimum over finite segments. Endpoints are tested against the faces
 // separately, so only the interior/interior candidate can improve it.
 u.subVectors(a2,a);w.subVectors(f2,f);b.subVectors(a,f)
 const aa=u.dot(u),cc=w.dot(w),ac=u.dot(w),ab=u.dot(b),cb=w.dot(b)
 const det=aa*cc-ac*ac
 if(det<=Number.EPSILON*aa*cc)return Infinity
 const s=(ac*cb-cc*ab)/det,t=(aa*cb-ac*ab)/det
 if(s<0||s>1||t<0||t>1)return Infinity
 return q.copy(a).addScaledVector(u,s).distanceToSquared(r.copy(f).addScaledVector(w,t))
}
function face(a,b){
 let best=Infinity
 for(const [x,y] of [[a,b],[b,a]]){
  const m=[x.a,x.b,x.c]
  for(let i=0;i<3;i++){
   if(cut(m[i],m[(i+1)%3],y))return 0
   y.closestPointToPoint(m[i],p)
   const n=p.distanceToSquared(m[i])
   if(n<best)best=n
  }
 }
 const x=[a.a,a.b,a.c],y=[b.a,b.b,b.c]
 for(let i=0;i<3;i++)for(let j=0;j<3;j++)
  best=Math.min(best,edge(x[i],x[(i+1)%3],y[j],y[(j+1)%3]))
 return best
}
// Guard against an implementation that only sees vertices or bounding boxes.
{
 const f=(...pts)=>new T.Triangle(...pts.map(x=>new T.Vector3(...x)))
 const edgeX=7.580999851226807,lo=3.482372522354126,hi=3.4999783039093018
 const z1=-25.304595947265625,z2=-25.312637329101562
 const sleeve=f([-edgeX,lo,z1],[-7.39900016784668,lo,z1],[-edgeX,hi,z2])
 assert(!cut(v().set(edgeX,lo,z1),v().set(edgeX,hi,z2),sleeve),'False intersection at mirrored brake unions')
 const a=f([0,0,0],[2,0,0],[0,2,0])
 for(const [test,dist] of [
  [f([1,0,-1],[1,0,1],[1,2,1]),0],
  [f([1,0,1],[2,-1,1],[0,-1,1]),1],
  [f([.2,.2,2],[1,.4,2],[0,1,2]),4],
  [f([1.25,1.25,0],[2,1.25,0],[1.25,2,0]),.125],
  [f([.2,-1,.2],[.2,1,.2],[.2,0,1]),.04]
 ])assert(Math.abs(face(a,test)-dist)<1e-8)
}
function read(node,i,t){
 const {pos,index}=node
 t.a.fromBufferAttribute(pos,index[3*i]);t.b.fromBufferAttribute(pos,index[3*i+1]);t.c.fromBufferAttribute(pos,index[3*i+2])
}
function cluster(pos,index,ids){
 const box=new T.Box3()
 const leaf={box,pos,index,ids,children:null}
 for(const i of ids){
  read(leaf,i,A)
  box.expandByPoint(A.a).expandByPoint(A.b).expandByPoint(A.c)
 }
 return leaf
}
function children(o){
 if(!o.children && o.ids.length>12){
  const ext=o.box.getSize(v())
  const axis=ext.x>=Math.max(ext.y,ext.z)?0:ext.y>=ext.z?1:2
  const idx=o.index,data=o.pos.array
  const mid=i=>data[3*idx[3*i]+axis]+data[3*idx[3*i+1]+axis]+data[3*idx[3*i+2]+axis]
  o.ids.sort((a,b)=>mid(a)-mid(b))
  const h=o.ids.length>>1
  o.children=[cluster(o.pos,o.index,o.ids.slice(0,h)),cluster(o.pos,o.index,o.ids.slice(h))]
  o.ids=null
 }
 return o.children
}
function gap(a,b){
 let n=0
 for(const k of ['x','y','z'])n+=Math.max(0,a.min[k]-b.max[k],b.min[k]-a.max[k])**2
 return n
}
function measure(a,b,maxMm=Infinity,port=null,reach=1.2){
 witness=null
 let best=(maxMm/100)**2
 const walk=(x,y)=>{
  if(best===0||gap(x.box,y.box)>=best)return
  if(port&&(x.box.distanceToPoint(port)>reach||y.box.distanceToPoint(port)>reach))return
  const L=children(x),R=children(y)
  if(L||R){
   let pairs
   if(!R||L&&x.box.getSize(p).lengthSq()>y.box.getSize(q).lengthSq())pairs=L.map(t=>[t,y])
   else pairs=R.map(t=>[x,t])
   pairs.sort(([a,b],[c,d])=>gap(a.box,b.box)-gap(c.box,d.box))
   for(const [m,n] of pairs)walk(m,n)
  }else{
   for(const i of x.ids){
    read(x,i,A)
    if(port&&A.closestPointToPoint(port,p).distanceTo(port)>reach)continue
    for(const j of y.ids){
     read(y,j,B)
     if(port&&B.closestPointToPoint(port,p).distanceTo(port)>reach)continue
     best=Math.min(best,face(A,B))
     if(best===0)return
    }
   }
  }
 }
 walk(a,b)
 return Math.sqrt(best)*100
}
function build(c,key,below=Infinity,pose=null){
 const id=c+(key==='MPS'?'':'_')+key
 const node=models.body.getObjectByName(id)
 if(!node)throw Error('No mesh '+id)
 return clusterNode(node,below,pose)
}
function clusterNode(node,below=Infinity,pose=null){
 node.updateWorldMatrix(true,true)
 const box=new T.Box3()
 const children=node.children.map(m=>{
  const pos=m.geometry.attributes.position.clone().applyMatrix4(m.matrixWorld)
  if(pose){
   const [,y,z,ty,tz,angle]=pose
   const tr=new T.Matrix4().makeTranslation(0,ty,tz)
   tr.multiply(new T.Matrix4().makeRotationX(angle)).multiply(new T.Matrix4().makeTranslation(0,-y,-z))
   pos.applyMatrix4(tr)
  }
  const index=m.geometry.index.array
  const ids=Array.from({length:index.length/3},(_,i)=>i)
  const kept=Number.isFinite(below)?ids.filter(i=>[0,1,2].every(j=>pos.getY(index[3*i+j])<below)):ids
  if(!kept.length)return null
  const group=cluster(pos,index,kept)
  group.material=m.material.name
  box.union(group.box)
  return group
 })
 return {box,children:children.filter(Boolean)}
}

// Weld coincident vertices at 0.01 mm for edge matching only. The
// setback test below uses the original unrounded triangle coordinates.
const edgeVertex=(pos,i)=>[pos.getX(i),pos.getY(i),pos.getZ(i)].map(x=>Math.round(x*10000)).join(',')
function lampEdges({pos,index},boundary){
 const found=new Map()
 const points=Array.from({length:pos.count},(_,i)=>edgeVertex(pos,i))
 for(let i=0;i<index.length;i+=3){
  const tri=[points[index[i]],points[index[i+1]],points[index[i+2]]]
  if(new Set(tri).size<3)continue
  for(let k=0;k<3;k++){
   const a=tri[k],b=tri[(k+1)%3],key=a<b?a+'/'+b:b+'/'+a
   found.set(key,(found.get(key)||0)+1)
  }
 }
 return new Set([...found].filter(([,n])=>!boundary||n===1).map(([k])=>k))
}

// Split the merged assembly at material boundaries. Pairwise tests
// between part IDs cannot see an optic breaking through its own lens.
function checkHeadlamp(id){
 const groups=clusterNode(models.body.getObjectByName(id)).children
 const byName=name=>groups.filter(g=>g.material===name)
 const [lens]=byName('Outer lamp cover'),[seat]=byName('Headlamp flange')
 assert.equal(byName('Outer lamp cover').length,1,id+' cover')
 assert.equal(byName('Headlamp flange').length,1,id+' flange')
 const rest=groups.filter(g=>g!==lens&&g!==seat)
 assert(rest.length>=12,id+' missing optics')
 const rim=lampEdges(lens,true),flange=lampEdges(seat,true)
 assert(rim.size>100,id+' incomplete lens perimeter')
 for(const e of rim)assert(flange.delete(e),id+' unsupported cover edge '+e)
 assert.equal(flange.size,rim.size,id+' open flange')
 for(const g of rest)for(const e of lampEdges(g,false))flange.delete(e)
 assert.equal(flange.size,0,id+' flange detached from case')
 let closest=Infinity
 for(const g of rest)closest=Math.min(closest,measure(lens,g,closest))
 // Numerical regression threshold only, not a workshop tolerance.
 assert(closest>.1,id+' internal part touches lens '+closest+' mm')
 console.log(id,'seated edges',rim.size,'minimum internal separation mm',closest.toFixed(3))
 if(id.startsWith('gg_head')){
  const bumper=clusterNode(models.body.getObjectByName('gg_bumperF')).children
  for(const name of ['Headlamp washer base','Headlamp washer jet']){
   const jets=bumper.filter(g=>g.material===name)
   assert.equal(jets.length,1,id+' missing '+name)
   const gap=measure(lens,jets[0],40)
   assert(gap>.1&&gap<40,id+' misplaced '+name+' '+gap+' mm')
   console.log(id,name,'cover clearance mm',gap.toFixed(3))
  }
 }
 if(id.startsWith('light')){
  // The old group-to-group check passed when the connector went through
  // the projector. Only the keyed plug may touch the dedicated socket.
  const wire=id==='lightL'?'wire_sys27':'wire_sys19'
  const branch=clusterNode(models.electro.getObjectByName(wire)).children
  const [socket]=byName('Headlamp rear socket'),[cup]=byName('Headlamp rear case')
  const plug=branch.find(g=>g.material==='Headlamp harness plug')
  assert(plug&&socket&&cup,id+' missing plug, socket or rear case')
  assert.equal(measure(plug,socket,1),0,id+' detached plug')
  assert.equal(measure(socket,cup,1),0,id+' detached socket')
  let gap=Infinity
  for(const g of groups){
   if(g!==socket&&g!==cup)assert(measure(g,socket,1)>.1,id+' socket cuts through optics')
   for(const w of branch){
    if(g===socket&&w===plug)continue
    gap=Math.min(gap,measure(g,w,Math.min(gap,35)))
   }
  }
  assert(gap>.1,wire+' outside the connector seat')
  console.log(id,wire,'clear of all other lamp surfaces mm',gap.toFixed(3))
 }
}
for(const lamp of ['light','bk_head','gg_head'])for(const side of ['L','R'])checkHeadlamp(lamp+side)

function checkRearLamp(id){
 const groups=clusterNode(models.body.getObjectByName(id)).children
 const one=name=>{
  const found=groups.filter(g=>g.material===name)
  assert.equal(found.length,1,id+' '+name)
  return found[0]
 }
 const lens=one('Rear lamp cover'),seat=one('Rear lamp flange'),bed=one('Rear lamp bed')
 const rim=lampEdges(lens,true),flange=lampEdges(seat,true)
 assert(rim.size>200,id+' incomplete case')
 for(const e of rim)assert(flange.delete(e),id+' unsupported edge '+e)
 for(const e of lampEdges(bed,true))assert(flange.delete(e),id+' missing bed '+e)
 assert.equal(flange.size,0,id+' detached return')
 // Two independent covers per side. Validate the orientation of each
 // triangle in the local rear-to-side quadrant, including the hatch tips.
 const {index,pos}=lens,sign=id.endsWith('L')?1:-1
 const a=v(),b=v(),c=v(),normal=v()
 const parent=Array.from({length:pos.count},(_,i)=>i)
 const root=i=>{while(i!==parent[i])i=parent[i];return i}
 for(let i=0;i<index.length;i+=3){
  a.fromBufferAttribute(pos,index[i])
  b.fromBufferAttribute(pos,index[i+1])
  c.fromBufferAttribute(pos,index[i+2])
  T.Triangle.getNormal(a,b,c,normal)
  assert(normal.x-sign*normal.z<0,id+' folded or degenerate triangle '+i/3)
  const base=root(index[i])
  parent[root(index[i+1])]=base
  parent[root(index[i+2])]=base
 }
 assert.equal(new Set(parent.map((_,i)=>root(i))).size,2,id+' separate inner and outer covers')
 const rest=groups.filter(g=>g!==lens&&g!==seat)
 let nearest=Infinity
 for(const g of rest)nearest=Math.min(nearest,measure(lens,g,nearest))
 assert(nearest>.1,id+' internal component cuts into the cover')
 const primary=groups.filter(g=>g.material.startsWith('Rear primary '))
 const secondary=groups.filter(g=>g.material.startsWith('Rear secondary '))
 assert(secondary.length>6,id+' missing forward reflectors')
 if(!id.startsWith('tail')){
  assert(primary.length>6,id+' missing recessed reflectors')
  let separation=Infinity
  for(const front of secondary)for(const back of primary)
   separation=Math.min(separation,measure(front,back,separation))
  assert(separation>.1,id+' small reflector cuts across main optic')
  console.log(id,'minimum separation between reflector layers mm',separation.toFixed(3))
 }else{
  // Each independent cup should be in front of the complete fluted panel.
  const other=rest.filter(g=>!secondary.includes(g))
  for(const front of secondary)for(const back of other)
   assert(measure(front,back,1)>.1,id+' BL reflector crosses its backing')
 }
 console.log(id,'seated edges',rim.size,'triangles',index.length/3,'minimum cover clearance mm',nearest.toFixed(3))
}
for(const lamp of ['tail','bk_tail','gg_tail'])for(const side of ['L','R'])checkRearLamp(lamp+side)

// These are drawing row-to-group checks, independent of the dynamic row count.
const rows={
 bk:{front:['strutF*','strutF*','lowerF*','stabilizerF','endLinkF*','memberF'],
     rear:['shockR*','springR*','lowerR*','upperR*','lateralR*','stabilizerR','endLinkR*','trailingR*','memberR']},
 gg:{front:['shockF*','shockF*','upperF*','lowerFF*','lowerRF*','stabilizerF','endLinkF*','memberF','brace'],
     rear:['shockR*','springR*','upperR*','lowerR*','lateralR*','trailingR*','stabilizerR','memberR']}
}
function investigate(k){
 const keys=k.split('/')
 const has=pattern=>keys.some(x=>pattern.test(x))
 // Scope for manual inspection. Some unions (e.g. a mount or a shield)
 // may be intentional. Keep them visible in --all and never call a
 // zero-distance sample a confirmed manufacturing defect.
 return (has(/^(tyre|wheel|cv)[FR][LR]$/)&&has(/^(interior|trailing|strut|shock|spring|belt|rails|rack|sump|block|floor|tank|straps)/))
  ||(has(/^aprons$/)&&has(/^(tyre|wheel|belt|trans)/))
  ||(has(/^prop$/)&&has(/^(rack|stabilizer|floor|interior|tank|rails|straps)/))
  ||has(/^(lowerHose|upperHose|ventHose|boost|cold|suction|tbFeed|tbReturn|tbBypass|pressureLine|batteryLead|recirc|vacuum|breather|wgSource|wgReturn|actuatorLine|psFeed|psPressure|psReturn|servoLine|brakePipe[12]|brakeLine[FR][LR])$/)
  ||(has(/^tb$/)&&has(/^(trans|airbox|belt|rack|rails|sump)/))
  ||(has(/^(rack|belt)$/)&&has(/^(rails|stabilizer|transfer|thermostat)/))
  ||(has(/^(spring|shock|lower)[RF][LR]$/)&&has(/^stabilizerR$/))
}
const all=process.argv.includes('--all')
const review=require('./fit-review.json')
const {figures}=require('../src/mps/workshop.json')
const report=process.argv.includes('--review')
const snapshot=process.argv.includes('--snapshot')
// The ledger records an audited snapshot. Never automatically accept a
// newly overlapping pair or convert a formerly open pair to "verified".
function rescan(c,current,groups){
 const initial=review.contacts.filter(([code])=>code===c)
 assert.equal(initial.length,c==='bk'?92:114)
 const baseline=[...initial,...review.gen1.filter(([code])=>code===c)]
 for(const [section,figure] of Object.entries(review.references[c]))assert(figures[c][section].includes(figure),c+' '+section+' figure changed')
 const records=new Map(baseline.map(([,pair,criterion,,previous,status=previous])=>[pair,{criterion,status}]))
 assert.equal(records.size,baseline.length)
 const flags=[],unknown=current.filter(key=>!records.has(key))
 const counts={priority:0,overlay:0,joint:0,uncertain:0,separated:0,mounted:0}
 for(const [key,{criterion,status}] of records){
  const [a,b]=key.split('/')
  assert(groups.includes(a)&&groups.includes(b),'Missing reviewed part '+c+' '+key)
  const kind=review.criteria[criterion].category
  assert(Object.hasOwn(review.classes,kind))
  if(status==='mounted'){
   assert.equal(criterion,'washer-mount')
   assert(require('./gen1-seats.json')[c].some(p=>p.split('/').sort().join('/')===key))
   counts.mounted++
   continue
  }
  const hit=current.includes(key)
  if(hit&&(kind==='priority'||status==='separated'))flags.push(key)
  counts[hit?kind:'separated']++
  if(report)console.log(c,key,criterion,hit?kind:'separated')
 }
 console.log(c,'fit ledger',counts)
 if(unknown.length)console.log('Unreviewed contacts:',unknown.join(' '))
 return [...flags,...unknown]
}
// Evaluate the same slider-crank pose function used by the interactive view.
function poseFunction(){
 const es=require('esbuild'),path=require('path')
 const root=path.resolve(__dirname,'..')
 const body=es.buildSync({bundle:true,entryPoints:[path.join(root,'src/mps/gen1-section.js')],write:false,
  alias:{three:path.join(root,'src/lib/three.module.min.js')},platform:'node',format:'cjs'}).outputFiles[0].text
 const out={}
 Function('module',body)(out)
 return out.exports.gen1Pose
}
const poseAt=poseFunction()
function sectionCheck(c,internal,mesh,validate){
 const p=[1,2,3,4]
 const keys=internal.map(g=>g.key)
 validate('crank','mechanism',3)
 for(const i of p){
  for(const n of [7,8,9,10])validate('piston'+i,'mechanism',n)
  for(const n of [6,11,13,14])validate('conrod'+i,'mechanism',n)
  const size=mesh('piston'+i).box.getSize(new T.Vector3())
  for(const d of [size.x,size.z])assert(Math.abs(d*100-87.5)<.01,c+' ring envelope '+i)
 }
 const strokes=p.map(()=>[]),samples=new Map()
 for(let deg=0;deg<=720;deg+=5){
  const t=deg*Math.PI/180
  const pose=new Map(poseAt(c,t).map(row=>[row[0].slice(3),row]))
  if(deg%90===0)samples.set(deg,pose)
  const C=pose.get('crank')
  assert(Math.abs(C[5]-t)<1e-8)
  for(const key of ['inCam','exCam'])assert(Math.abs(pose.get(key)[5]-t/2)<1e-8,c+' cam ratio')
  for(const i of p){
   const [,py,pz,ty,tz]=pose.get('piston'+i)
   const [,ry,rz,uy,uz,a]=pose.get('conrod'+i)
   const l=Math.hypot(py-ry,pz-rz)
   assert(Math.abs(Math.hypot(uy-C[3],uz-C[4])*100-47)<.01,c+' crank throw '+i)
   assert(Math.hypot(uy+l*Math.cos(a)-ty,uz+l*Math.sin(a)-tz)<1e-5,c+' wrist pin '+i+' at '+deg)
   strokes[i-1].push(100*ty)
  }
  for(const [i,j] of [[0,3],[1,2]])assert(Math.abs(strokes[i].at(-1)-strokes[j].at(-1))<1e-5)
 }
 for(const heights of strokes)assert(Math.abs(Math.max(...heights)-Math.min(...heights)-94)<.01,c+' stroke')
 console.log(c,'section groups',keys.length,'145 sampled crank angles, 87.5 mm ring envelope, 94 mm stroke')
 const passes=process.argv.includes('--motion')?[...samples].slice(0,-1):[[0,samples.get(0)]]
 for(const [deg,pose] of passes){
  const M=Object.fromEntries(keys.map(k=>[k,deg?build(c,k,Infinity,pose.get(k)):mesh(k)]))
  const hits=[]
  for(const [i,k] of keys.entries())for(const j of keys.slice(i+1)){
   if(gap(M[k].box,M[j].box)>.03**2)continue
   if(measure(M[k],M[j],3)<=eps)hits.push([k,j].sort().join('/'))
  }
  const intended=['crank/timing','exCam/timing','inCam/timing','exCam/valves','inCam/valves']
  for(const i of p)intended.push('conrod'+i+'/crank','conrod'+i+'/piston'+i)
  const missing=intended.filter(pair=>!hits.includes(pair)),extra=hits.filter(pair=>!intended.includes(pair))
  if(extra.length||missing.length)console.log(c,'section angle',deg,'missing',missing,'unexpected',extra)
  failures+=missing.length+extra.length
  if(process.argv.includes('--motion')){
   const gaps=p.map(i=>measure(M['piston'+i],M.valves))
   console.log(c,'section angle',deg,'minimum piston to valve mm',Math.min(...gaps).toFixed(3))
  }
 }
}
// Probe the indexed geometry, not just the metadata. These local stations
// are regression references in the model. The workshop plates specify
// port topology and nut width, not installed coordinates.
function checkConnections(c,mesh){
 const bk=c==='bk'
 const vertices=key=>{
  const obj=models.body.getObjectByName(c+'_'+key)
  return obj.children.flatMap(({geometry:g})=>Array.from(new Set(g.index.array),i=>
    v().fromBufferAttribute(g.attributes.position,i).toArray()))
 }
 const ports=vertices('dsc')
 const rim=(ps,axis,center,radius,count)=>{
  const ring=ps.map(p=>p.map((x,i)=>x-center[i])).filter(p=>Math.abs(p[axis])<1e-5)
    .map(p=>p.filter((x,i)=>i!==axis)).filter(([x,y])=>Math.abs(Math.hypot(x,y)-radius)<1e-5)
  const points=[]
  for(const [x,y] of ring)if(!points.some(([a,b])=>Math.hypot(a-x,b-y)<1e-5))points.push([x,y])
  assert.equal(points.length,count,c+' incomplete ring at '+center.join(','))
  return points
 }
 assert(figures[c].absHydraulic.includes(bk?'629776309':'189602507'))
 for(const j of [0,1]){
  const id='brakePipe'+(j+1),end=parts[c+'_'+id].ends[1],ps=vertices(id)
  const s=j?1:-1
  const p=bk?[-4.576-s*.409,6.916,-2.389]:[-5.491+s*.434,6.471,3.443]
  assert(v().fromArray(end).distanceTo(v().fromArray(p))<1e-5,c+' '+id+' inlet changed')
  const top=bk?[p[0],7.010,p[2]]:[p[0],p[1],3.3225]
  const hex=rim(ps,bk?1:2,top,.1/Math.sqrt(3),6)
  // Project onto normals to all three pairs of opposing flats.
  for(const angle of [0,Math.PI/3,2*Math.PI/3]){
   const d=hex.map(([a,b])=>a*Math.cos(angle)+b*Math.sin(angle))
   assert(Math.abs(100*(Math.max(...d)-Math.min(...d))-10)<.001,c+' flare nut')
  }
  if(bk){
   rim(ports,1,[-4.576+s*.163,6.924,-2.756],.072,6)
   rim(ports,2,[-4.576+s*.384,6.715,-2.094],.067,6)
  }else{
   for(const dx of [.425,.177])rim(ports,1,[-5.491+s*dx,6.7215,4.11],.074,6)
  }
 }
 if(!bk){
  const lead=models.body.getObjectByName('gg_egrLead'),wires=[]
  const colors=[0xb7252d,0xecdfd4,0xf297ad,0xefc536,0xecdfd4,0x96999b]
  for(const m of lead.children){
   const rgb=m.material.color.getHex(),stripe=rgb===0x248750
   if(!stripe&&!colors.includes(rgb))continue
   const g=m.geometry,ps=g.attributes.position
   const tree=cluster(ps,g.index.array,Array.from({length:g.index.count/3},(_,i)=>i))
   if(stripe){
    assert.equal(wires.length,1)
    wires[0].children.push(tree)
    wires[0].box.union(tree.box)
    continue
   }
   const i=wires.length
   assert.equal(rgb,colors[i],'EGR cavity colour order')
   const tip=new T.Vector3(2.292+(1-i%3)*.049,6.578+(i<3?.026:-.026),-.615)
   assert(tree.box.distanceToPoint(tip)<.001,'EGR wire ends outside its cavity')
   wires.push({box:tree.box.clone(),children:[tree]})
  }
  assert.equal(wires.length,6)
  assert.equal(wires[0].children.length,2)
  let separation=Infinity
  for(const [i,a] of wires.entries())for(const b of wires.slice(i+1))
   separation=Math.min(separation,measure(a,b))
  assert(Number.isFinite(separation)&&separation>eps,'GG EGR wire tails touch')
  console.log('GG EGR · 15 wire pairs, smallest modeled separation in mm',separation.toFixed(3))
  // Separate 1 mm test regions in the six female contacts. A common
  // shell touching the actuator cannot satisfy these checks.
  for(const dx of [-.049,0,.049])for(const dy of [-.026,.026]){
   const point=new T.Vector3(2.292+dx,6.578+dy,-.397)
   const d=measure(mesh('egrLead'),mesh('egr'),Infinity,point,.01)
   assert(d<=eps,'GG EGR contact at '+point.toArray()+' separated by '+d+' mm')
  }
 }
 console.log(c,'DSC · two inlet positions, two 10 mm nuts and four outlets'+(bk?'':' · six local EGR contacts'))
}
let failures=0
for(const c of ['bk','gg']){
 const cache=new Map()
 const allGroups=Object.values(parts).filter(p=>p.vehicle===c)
 const car=allGroups.filter(p=>p.system!=='internal')
 const internal=allGroups.filter(p=>p.system==='internal')
 const mesh=k=>{if(!cache.has(k))cache.set(k,build(c,k));return cache.get(k)}
 // The apertures are cut out of the painted fascia. A cover must seat
 // on the bumper and the recessed lamp body must clear the support.
 for(const id of ['headL','headR']){
  const housing=mesh(id)
  assert(measure(housing,mesh('bumperF'),1)<=eps,c+' detached '+id)
  for(const k of ['aprons','upperPanel','rad','carrier','hood','MPS','acHigh']){
   assert(measure(housing,mesh(k),1)>eps,c+' '+id+' crosses '+k)
  }
 }
 for(const [section,entries] of Object.entries(rows[c])){
  entries.forEach((pattern,index)=>{
   for(const side of pattern.endsWith('*')?['L','R']:['']){
    const key=pattern.replace('*',side),part=car.find(p=>p.key===key)
    assert(part?.section===section&&part.drawingRows.includes(index+1),c+' '+section+' row '+(index+1)+' '+key)
   }
  })
 }
 const validate=(k,section,row)=>{
  const p=parts[c+'_'+k]
  assert(p?.section===section&&p.drawingRows?.includes(row),c+' '+k+' '+section+' row '+row)
 }
 sectionCheck(c,internal,mesh,validate)
 checkConnections(c,mesh)
 for(const [k,i] of Object.entries({cooler:0,bypass:1,tb:2,manifold:3,wgSolenoid:4,snail:5})){
  validate(k,'intake',(c==='bk'?[9,10,13,16,17,18]:[4,5,6,8,9,10])[i])
 }
 for(const i of [1,2,3,4]){
  validate('coil'+i,'ignition',1)
  validate('plug'+i,'ignition',2)
  validate('injector'+i,'fuel',1)
 }
 validate('neck','head',1)
 validate('thermostat',c==='bk'?'cooling':'thermo',c==='bk'?4:3)
 validate('rail','fuel',2)
 validate('fuelSensor','fuel',3)
 validate('battery','charge',1)
 validate('alternator','charge',2)
 validate('starter','starter',1)
 validate('belt','engine',1)
 validate('block','engine',3)
 assert.equal(parts[c+'_block'].generation,1,c+' block generation')
 // The two workshop manuals use different steering reservoir mountings,
 // booster rows and DSC assemblies. Keep route identity independent of labels.
 validate('servo','boostServo',c==='bk'?5:6)
 validate('master','master',c==='bk'?7:5)
 validate('dsc','absHydraulic',c==='bk'?3:4)
 for(const key of ['brakePipe1','brakePipe2'])validate(key,'absHydraulic',2)
 validate('psPump','powerSteering',c==='bk'?5:1)
 validate('psBottle','powerSteering',c==='bk'?6:8)
 if(c==='bk'){
  validate('master','master',8)
  validate('psPressure','powerSteering',2)
  validate('psFeed','powerSteering',3)
  validate('psFeed','powerSteering',4)
  assert.equal(parts.bk_servoLine.section,'vacuumHose')
 }else{
  validate('servoLine','boostServo',1)
  assert(!parts.gg_psFeed,'GG uses a pump-mounted reservoir')
 }
 validate('trans','trans',1)
 validate('gearSeals','trans',3)
 validate('neutral','trans',4)
 if(c==='bk')validate('shift','trans',5)
 else{
  for(const [n,k] of ['oilTemp','solenoid','awdControl','coupling'].entries())validate(k,'awd',n+1)
  for(const [n,k] of ['rearSeals','pinionSeal','rearDiff'].entries())validate(k,'diff',n+2)
  for(const [n,k] of ['transferSeal','transferCooler','transfer'].entries())validate(k,'transfer',n+2)
  for(const [k,target] of [['clutchBranch','solenoid'],['tempBranch','oilTemp']]){
   assert.deepEqual(parts['gg_'+k].connects,['awdControl',target])
   assert.equal(parts['gg_'+k].section,'awdCircuit')
  }
 }
 const pairs=new Set(),contacts=[],gaps=[]
 function link(k,m){
  const key=[k,m].sort().join('/')
  if(pairs.has(key))return
  pairs.add(key)
  const mm=measure(mesh(k),mesh(m))
  if(mm>eps)gaps.push(key+' '+mm.toFixed(3))
  else contacts.push(key)
 }
 // These joints must touch as well. A new missing seat is a regression.
 for(const pair of require('./gen1-seats.json')[c])link(...pair.split('/'))
 // 2007 Owner's Manual 8-17, lower drawing. The power-steering reservoir
 // sits ahead of the coolant bottle. Z increases towards the front bumper.
 // Check the two stays individually. One shared contact is insufficient.
 if(c==='bk'){
  const station=k=>mesh(k).box.getCenter(v()).z
  assert(station('expansion')<station('psBottle')&&station('psBottle')<station('washer'),
   'BK reservoir order in 8-17')
  // 406110902 and 681712452, reconstructed centres, in 100 mm scene units.
  for(const [mate,x,y,z] of [['aprons',-6.45,6.43,2.047],['aprons',-6.45,6.43,3.558],['psBottle',-6.247,6.58,3.558]]){
   const dist=measure(mesh('expansion'),mesh(mate),10,new T.Vector3(x,y,z),.235)
   assert(dist<=eps,'BK coolant tank support at '+z+' to '+mate)
  }
  for(const [a,b] of [['psFeed','expansion'],['acLiquid','expansion'],['ventHose','psBottle'],['reservoirBleed','psBottle'],['psBottle','washer']])
   assert(measure(mesh(a),mesh(b),10)>eps,'BK routing crosses '+a+' / '+b)
 }
 const mandatory={
  lowerHose:['thermostat','rad'],upperHose:['neck','rad'],ventHose:['expansion',c==='gg'?'fillerNeck':'rad'],
  tbFeed:['tb','neck'],tbReturn:['tb','tbBypass'],tbBypass:['thermostat','tbReturn'],
  boost:['snail','cooler'],cold:['cooler','tb'],suction:['airbox','snail'],
  pressureLine:['pumpHP','rail'],batteryLead:['battery','relay'],
  recirc:['bypass','suction'],vacuum:['bypass','manifold'],breather:['camCover','suction'],
  wgSource:['snail','wgActuator'],wgReturn:['wgSolenoid','suction'],actuatorLine:['wgActuator','wgSolenoid'],
  turboFeed:['block','snail'],turboReturn:['snail','block'],
  servoLine:['servo','manifold'],brakePipe1:['master','dsc'],brakePipe2:['master','dsc'],
  psPressure:['psPump','rack'],psReturn:['rack','psBottle'],...(c==='bk'?{psFeed:['psBottle','psPump']}:{})
 }
 for(const end of ['FL','FR','RL','RR']){
  const id='brakeLine'+end
  validate(id,'absHydraulic',2)
  mandatory[id]=['dsc','caliper'+end]
 }
 const climate={
  heaterFeed:['heaterPorts','head'],heaterReturn:['heaterPorts','block'],
  acLow:['acPorts','acCompressor'],acHigh:['acCompressor','condenser'],acLiquid:['condenser','acPorts']
 }
 Object.assign(mandatory,climate,c==='bk'?{
  reservoirBleed:['expansion','neck'],reservoirReturn:['expansion','lowerHose'],
  oilCoolerWater:['oilCooler','thermostat'],oilCoolerPipe:['oilCooler','tbBypass'],
  // BK turbo installation 375026126 shows the rigid pipe at the turbo.
  turboEgr:['snail','egr'],turboPipe:['snail','turboWater'],turboWater:['turboPipe','block']
 }:{
  transferTurbo:['snail','transferCooler'],transferWater:['transferCooler','transferPipe'],
  transferPipe:['transferWater','block'],oilThermo:['oilCooler','thermostat'],
  oilWater:['oilCooler','tbBypass'],egrWater:['snail','egr']
 })
 for(const [key,ends] of Object.entries(mandatory))assert.deepEqual(parts[c+'_'+key]?.connects,ends,c+' '+key+' topology')
 if(c==='gg'){
  const targets={
   batteryEarth:['battery','aprons'],engineFeed:['bulkhead','coilLoom'],
   injectorSpine:['engineFeed','fuelSensor'],mafLead:['relay','maf'],
   throttleLead:['injectorSpine','tb'],dscLoom:['bulkhead','dsc'],
   fanHarness:['dscLoom','fanMotor0'],fanBridge:['fanMotor0','fanMotor1'],
   egrLead:['engineFeed','egr']
  }
  for(let i=1;i<=4;i++)targets['injectorTail'+i]=['injectorSpine','injector'+i]
  for(const [key,pair] of Object.entries(targets))assert.deepEqual(parts['gg_'+key]?.connects,pair,'GG '+key+' endpoints')
  for(const [key,row] of Object.entries({acPorts:3,heaterPorts:3,acCompressor:5,condenser:6,heaterFeed:7,heaterReturn:7,acLow:8,acHigh:8,acLiquid:8}))validate(key,'hvac',row)
  assert(mesh('dsc').box.min.z>mesh('aprons').box.min.z && mesh('dsc').box.min.z>2.5 && mesh('dsc').box.max.x<mesh('psBottle').box.min.x,'GG DSC belongs beside the washer filler')
  assert(mesh('expansion').box.min.z>mesh('manifold').box.max.z && mesh('expansion').box.min.x>mesh('psBottle').box.max.x,'GG bottle belongs inboard and ahead of the manifold')
  assert(mesh('battery').box.getSize(v()).z>mesh('battery').box.getSize(v()).x,'GG battery is longitudinal')
 }
 const ports=[]
 // Keep the two pressure line regions disjoint on both the master and DSC.
 for(const i of [0,1]){
  const p=['brakePipe1','brakePipe2'].map(k=>new T.Vector3(...parts[c+'_'+k].ends[i]))
  assert(p[0].distanceTo(p[1])>.16,c+' brake feeds terminate at the same modeled port')
 }
 for(const x of car)if(x.connects||x.ends){
  assert.equal(x.connects.length,x.ends.length)
  for(const [i,m] of x.connects.entries()){
   link(x.key,m)
   const port=new T.Vector3(...x.ends[i])
   // At the caliper the union rim meets the cap 11.7 mm from its axis.
   // The outlet uses a separate 8 mm sphere at the face of the HU/CM.
   // The GG joint sleeve is 39.2 mm in diameter. Probe its outer seat
   // locally, then restrict other new routes to their own fittings.
   const reach=x.key==='fillJoint'?.25:x.system==='fuel'||x.section==='turboOil'||x.section==='turboMount'?.15:
    x.wheelCircuit&&i===1?.12:/^brake(Pipe[12]|Line[FR][LR])$/.test(x.key)?.08:x.bayBranch||x.system==='hvac'?.15:x.system==='hydraulics'?.24:1.2
   const mm=measure(mesh(x.key),mesh(m),Infinity,port,reach)
   ports.push({from:x.key,to:m,port:i+1,gapMm:Number.isFinite(mm)?Number(mm.toFixed(4)):'no local face',open:mm>eps})
  }
 }
 const open=ports.filter(p=>p.open)
 console.log(c,car.length,'mesh groups,',ports.length,'endpoint checks,',open.length,'open')
 if(all||open.length)console.table(all?ports:open)
 failures+=open.length
 for(const i of [1,2,3,4]){
  link('coilLoom','coil'+i)
  link('coil'+i,'plug'+i)
  link('plug'+i,'head')
  link('injector'+i,'head')
  link('injector'+i,'rail')
 }
 // The bypass inlet seats on the cold-side charge pipe. Its return hose
 // and vacuum reference have their own pair of endpoint probes.
 link('bypass','cold')
 link('roof','aerial')
 // Door skins bear against the recessed channels and the beltline weatherstrips.
 // Independent paint-to-paint gaps are measured in gen1-gaps.cjs.
 for(const key of ['doorFL','doorFR','doorRL','doorRR']){
  link('MPS',key)
  link('roof',key)
 }
 // The wing crown stays on the body when the bonnet is removed.
 const corner=measure(mesh('MPS'),mesh('screen'),30)
 assert(corner>eps&&corner<30,c+' wing crown must clear the screen and wiper base')
 console.log(c,'wing crown to screen group, mm',corner.toFixed(3))
 link('bulkhead','servo')
 link('waterPump','belt')
 link('waterPump','block')
 if(c==='bk')link('maf','airbox')
 // Additional seats of the oil filter module and the EGR flange.
 const mounts=c==='bk'?[['oilAdapter','block'],['oilAdapter','oilFilter'],['oilAdapter','oilCartridge'],['oilAdapter','oilCooler'],['oilFilter','oilCartridge']]:[['oilFilter','block'],['oilFilter','oilCooler']]
 for(const [a,b] of [...mounts,['egr','head']])link(a,b)
 for(const [a,b] of [['acCompressor','belt'],['condenser','carrier'],['bulkhead','heaterPorts'],['bulkhead','acPorts']])link(a,b)
 if(c==='gg'){
  link('dscMount','dsc')
  link('dscMount','aprons')
  link('fillerNeck','rad')
  link('maf','suction')
  link('rhMount','camCover')
  link('rhMount','aprons')
  link('batteryBar','battery')
  link('batteryBar','aprons')
 }else link('bulkhead','dsc')
 link('master','servo')
 link('psPump','belt')
 if(c==='gg')link('psBottle','psPump')
 else link('psBottle','aprons')
 for(const [a,b] of [['fuelSensor','rail'],['pumpHP','head'],['camCover','head'],['camCover','filler'],['cooler','icCover'],['block','dipstick'],['starter','trans'],['alternator','belt']])link(a,b)
 for(const [a,b] of [['block','trans'],['block','sump'],['block','head'],['block','belt'],['head','manifold'],['tb','manifold'],['head','hotManifold'],['hotManifold','snail'],['trans','frontDiff'],['dump','precatalyst'],['dump','catalyst']])link(a,b)
 if(c==='gg')for(const [a,b] of [['transfer','frontDiff'],['transfer','transferCooler'],['coupling','rearDiff']])link(a,b)
 for(const [k,m] of [['gearSeals','trans'],['gearSeals','frontDiff'],['neutral','trans'],['straps','tank'],['rad','carrier'],['memberR','stabilizerR'],['shroud','rad']])link(k,m)
 if(c==='gg'){
  for(const [k,m] of [['oilTemp','rearDiff'],['solenoid','coupling'],['pinionSeal','rearDiff'],['transferSeal','transfer'],['rearSeals','rearDiff'],['awdControl','interior']])link(k,m)
 }else link('shift','trans')
 for(const suffix of ['FL','FR','RL','RR']){
  const front=suffix.startsWith('F'),p=front?'F':'R'
  const joins=(a,...others)=>others.forEach(b=>link(a+suffix,b+suffix))
  joins('hub','disc','caliper')
  joins('wheel','tyre','disc')
  link('endLink'+suffix,'stabilizer'+p)
  if(front){
   if(c==='gg'){
    joins('hub','upper','lowerF','lowerR')
    joins('shock','lowerF','endLink')
    link('memberF','lowerF'+suffix)
    link('memberF','lowerR'+suffix)
   }else{
    joins('hub','strut','lower')
    joins('strut','endLink')
    link('memberF','lower'+suffix)
   }
   link('hub'+suffix,'rack')
  }else{
   joins('hub','trailing','upper','lateral','lower','shock')
   joins('lower','spring','endLink')
   for(const k of ['upper','lateral','lower'])link('memberR',k+suffix)
  }
 }
 console.log(c,'intended adjacencies',pairs.size,'separated surfaces in mm',gaps)
 failures+=gaps.length
 // Check the damper body separately. The upper mounting seat is allowed
 // to touch the tower, but the moving barrel must clear the floor.
 for(const key of ['shockRL','shockRR']){
  const lower=build(c,key,mesh(key).box.max.y-.3)
  const barrel=measure(lower,mesh('floor'))
  assert(lower.children.length&&barrel>eps&&Number.isFinite(barrel),c+' '+key+' through wheelhouse')
  assert(measure(mesh(key),mesh('floor'))<=eps,c+' '+key+' unseated upper mount')
  console.log(c,key,'barrel to floor mm',barrel.toFixed(3))
 }
 // Independent check for separation of service lines. The measured values
 // describe this static routing only. No clearance standard is inferred.
 // The new inboard wheelhouse returns belong to the outer body group.
 // Check the dampers and tyres on both sides, plus the asymmetric GG filler.
 const returns=['shockRL','shockRR','tyreRL','tyreRR']
 if(c==='gg')returns.push('fillPipe','fillJoint')
 for(const key of returns){
  const mm=measure(mesh('MPS'),mesh(key))
  assert(Number.isFinite(mm)&&mm>eps,c+' rear wheel housing intersects '+key)
  if(all||snapshot)console.log(c,'rear housing to',key,'mm',mm.toFixed(3))
 }
 for(const s of ['L','R'])assert(measure(mesh('fog'+s),mesh('bumperF'),5)<=eps,c+' fog bezel seat '+s)
 const hydraulicClearances=[['brakePipe1','brakePipe2'],['psPressure','psReturn'],['psPressure','belt'],['psReturn','belt'],['servoLine','cold']]
 if(c==='bk')hydraulicClearances.push(['psFeed','belt'],['neck','trans'],['psReturn','reservoirReturn'])
 else hydraulicClearances.push(['oilFilter','brace'],['oilFilter','memberF'],['egrLead','suction'],['oilThermo','tbBypass'],['oilThermo','lowerHose'])
 const turboCoolant=c==='bk'?'turboPipe':'transferTurbo'
 hydraulicClearances.push(['turboFeed','turboReturn'],['turboReturn','rack'],['turboFeed','hotManifold'],
  [turboCoolant,'rack'],['turboReturn',turboCoolant],['turboFeed',c==='bk'?'turboEgr':'egrWater'])
 for(const [a,b] of hydraulicClearances){
  const mm=measure(mesh(a),mesh(b))
  assert(Number.isFinite(mm)&&mm>eps,c+' '+a+'/'+b+' service line interference')
  if(all||snapshot)console.log(c,'hydraulic clearance mm',a+'/'+b,mm.toFixed(3))
 }
 const extra=[],near=[]
 const keys=car.map(x=>x.key)
 let broad=0,examined=0
 for(const [i,a] of keys.entries())for(const b of keys.slice(i+1)){
  const key=[a,b].sort().join('/')
  if(pairs.has(key))continue
  examined++
  if(gap(mesh(a).box,mesh(b).box)>.03**2)continue
  broad++
  const mm=measure(mesh(a),mesh(b),3)
  if(mm<=eps){
   extra.push(key)
   if(process.argv.includes('--trace'))console.log('Point-mm',c,key,witness?witness.join(','):'near')
  }
  else if(mm<2.999999)near.push(key+' '+mm.toFixed(2))
 }
 if(snapshot||process.argv.includes('--gaps')){
  for(const [code,key,,,,status,saved] of review.contacts.concat(review.gen1)){
   if(c!==code)continue
   const mm=measure(...key.split('/').map(mesh))
   assert(Number.isFinite(mm)&&mm>=0,c+' '+key+' invalid gap')
   if(snapshot){
    const state=mm<=eps?(status==='mounted'?'mounted':'open'):'separated'
    if(status!==state||!Number.isFinite(saved)||Math.abs(mm-saved)>.001){
     console.log('Ledger changed',c,key,status,saved,'now',state,mm.toFixed(3))
     failures++
    }
   }
   if(process.argv.includes('--gaps'))console.log('Gap-mm',c,key,mm.toFixed(3))
  }
 }
 const candidates=[...new Set([...extra.filter(investigate),...rescan(c,extra,keys)])]
 console.log(c,'pairs',examined+pairs.size,'additional close candidates',broad,'additional contacts',extra.length,'priority review',candidates.length)
 console.log('Review:',candidates.join(' '))
 failures+=candidates.length
 if(all){
  console.log('Touching adjacency pairs:',contacts.join(' '))
  console.log('Additional contacts:',extra.join(' '))
  console.log('Additional pairs within 3 mm:',near.join(' '))
 }
}
console.log('Scene screening only. Manual fitment, service limits and operating clearances remain open.')
if(failures&&process.argv.includes('--strict'))process.exitCode=1
