// Run from the repository root. Standard-size inspection values and sources
// are in bk-review.md and gg-review.md. The section is measured independently
// of the generators. Scene coordinates identify sampling planes only.
'use strict'
const assert=require('node:assert/strict')
const {models,T}=require('../check.cjs')
const sampleEps=.0005 // millimetres, for Float32 coordinates
const close=(v,t)=>Math.abs(v-t)<sampleEps
const low=(ps,j)=>ps.reduce((v,p)=>Math.min(v,p[j]),Infinity)
const high=(ps,j)=>ps.reduce((v,p)=>Math.max(v,p[j]),-Infinity)
const span=(ps,j)=>high(ps,j)-low(ps,j)
const centre=(ps,j)=>(high(ps,j)+low(ps,j))/2
const radius=([,y,z],cy,cz)=>Math.hypot(y-cy,z-cz)
const plane=(ps,x)=>ps.filter(p=>close(p[0],x))
const p=new T.Vector3()
// Reading only indexed vertices prevents unused points from extending a face.
function vertices(id){
 const group=models.body.getObjectByName(id)
 assert(group,id+' missing')
 group.updateWorldMatrix(true,true)
 const ps=[]
 for(const mesh of group.children){
  const g=mesh.geometry
  for(const i of new Set(g.index.array)){
   p.fromBufferAttribute(g.attributes.position,i).applyMatrix4(mesh.matrixWorld)
   ps.push([100*p.x,100*p.y,100*p.z])
  }
 }
 return ps
}
function interval(scope,x,lo,hi=lo){
 assert(Number.isFinite(x)&&x>=lo-sampleEps&&x<=hi+sampleEps,
  scope+' measured '+x+' mm, expected '+lo+' to '+hi)
 return x
}
// Reach 10 mm above the bottom at the two thrust-axis skirt generators.
// Interpolate on the mesh's straight sides, avoiding the wider ring lands.
function skirt(points,x){
 const gauge=low(points,1)+10
 const sides=[-1,1].map(s=>{
  const row=points.filter(([a,,z])=>close(a,x)&&s*(z-89.4)>38).sort((a,b)=>a[1]-b[1])
  const i=row.findIndex(p=>p[1]>=gauge)
  assert(i>0,'Skirt does not span the gauge height')
  const a=row[i-1],b=row[i]
  return a[2]+(gauge-a[1])*(b[2]-a[2])/(b[1]-a[1])
 })
 return sides[1]-sides[0]
}
// Check the complete end ring, not just the largest radial vertex. On the
// small end compare the distance to each polygon side with the wrist pin.
function ring(scope,ps,y,z,min,max){
 const rim=ps.map(p=>[p[1]-y,p[2]-z])
  .filter(([a,b])=>Math.hypot(a,b)>min*.45)
  .sort((a,b)=>Math.atan2(a[1],a[0])-Math.atan2(b[1],b[0]))
 let inner=Infinity,outer=0,segments=0
 for(const [i,[a,b]] of rim.entries()){
  const [c,d]=rim.at(i-1)
  const radius=Math.hypot(a,b)
  interval(scope,2*radius,min,max)
  outer=Math.max(outer,radius)
  const length=Math.hypot(a-c,b-d)
  if(length<sampleEps)continue
  assert(length<radius*.4,scope+' incomplete ring')
  inner=Math.min(inner,Math.abs(a*d-b*c)/length)
  segments++
 }
 assert(segments>=20,scope+' missing radial samples')
 return {outer,inner}
}
function engine(car){
 const part=k=>vertices(car+'_'+k)
 const crank=part('crank'),z=89.4
 const station=i=>-87.6+(i-1.5)*101.9
 const journal=i=>-87.6+(i-2)*101.9
 let gap=Infinity,pinMargin=Infinity
 for(let i=0;i<=4;i++){
  for(const s of [-1,1]){
   const x=journal(i)
   ring('main '+i,plane(crank,x+s*18.3),426.9,z,51.98,52)
  }
 }
 for(let i=0;i<4;i++){
  const n=i+1,x=station(i),y=426.9+((i===0||i===3)?47:-47)
  const piston=part('piston'+n),rod=part('conrod'+n)
  interval('skirt '+n,skirt(piston,x),87.465,87.495)
  interval('ring envelope '+n,span(piston,2),87.5)
  for(const s of [-1,1]){
   ring('crankpin '+n,plane(crank,x+s*22.55),y,z,51.98,52)
   const pinFace=plane(piston,x+s*41.3)
   const pinY=centre(pinFace,1)
   const pin=ring('pin '+n,pinFace,pinY,z,22.495,22.500)
   const smallFace=plane(rod,x+s*11.35).filter(p=>radius(p,pinY,z)<12)
   const smallY=centre(smallFace,1)
   const small=ring('small bore '+n,smallFace,smallY,z,22.510,22.521)
   const bigFace=plane(rod,x+s*14.35)
   interval('rod centres '+n,smallY-centre(bigFace,1),150.65,150.75)
   const margin=small.inner-pin.outer-Math.abs(pinY-smallY)
   assert(margin>0,car+' small end '+n+' facets cross wrist pin by '+(-margin)+' mm')
   pinMargin=Math.min(pinMargin,margin)
  }
  const tip=part('plug'+n).filter(([u,,v])=>Math.hypot(u-x,v-z)<.91)
  const earth=high(tip.filter(p=>p[1]<631.2),1)
  const center=low(tip.filter(p=>p[1]>631.2),1)
  gap=Math.min(gap,interval('plug '+n,center-earth,.7,.8))
 }
 for(const side of [-1,1]){
  const key=side<0?'exCam':'inCam',cam=part(key)
  for(let i=0;i<=4;i++)for(const s of [-1,1]){
   // Section layout coordinates only. GG allows room for full-length valves.
   // The journal diameter interval is the workshop dimension.
   ring(key+' journal '+i,plane(cam,journal(i)+s*8.65),car==='gg'?789:694.9,z+side*37.4,24.96,24.98)
  }
  for(let i=0;i<4;i++)for(const d of [-19.8,19.8]){
   const mid=plane(cam,station(i)+d)
   let height=0
   for(const [,y,z] of mid)for(const p of mid)height=Math.max(height,radius(p,y,z))
   interval(key+' lobe '+(i+1),height,side<0?41.18:42.44)
  }
 }
 console.log(car,'5 mains, 4 throws, 4 skirts, 4 rods and pins, 10 cam journals, 16 lobes, 4 plugs',
  'minimum sampled plug gap',gap.toFixed(3),'mm, pin-to-flat margin',pinMargin.toFixed(5),'mm')
}
function wheelEnds(car){
 const bk=car==='bk'
 for(const end of ['FR','FL','RR','RL']){
  const rear=end.startsWith('R'),name=car+' '+end
  const track=bk?(rear?1525:1535):1540
  const y=325.35,z=rear?(bk?-2640:-2675):0
  const disc=vertices(car+'_disc'+end),expected=rear?(bk?280:314):320
  for(const j of [1,2])interval(name+' rotor',span(disc,j),expected)
  const tyre=vertices(car+'_tyre'+end)
  interval(name+' tyre diameter',span(tyre,1),650.7)
  // On the lug face, group the five hexagonal caps by distance and
  // recover each centre without filtering by the expected circle radius.
  const caps=[]
  for(const p of vertices(car+'_wheel'+end)){
   if(!close(Math.abs(p[0]),track/2+105.8)||radius(p,y,z)>75)continue
   const cap=caps.find(c=>radius(p,c[0][1],c[0][2])<21)
   if(cap)cap.push(p)
   else caps.push([p])
  }
  assert.equal(caps.length,5,name+' lug count')
  for(const cap of caps){
   assert(cap.length>=6,name+' missing hex faces')
   const r=Math.hypot(centre(cap,1)-y,centre(cap,2)-z)
   interval(name+' pitch circle',2*r,114.3)
  }
 }
 console.log(car,'4 wheel ends, 20 wheel fasteners, nominal tyre and disc diameters')
}
for(const car of ['bk','gg']){engine(car);wheelEnds(car)}
console.log('Selected mesh dimensions only. Operating fit, service clearances and market applicability remain open.')
