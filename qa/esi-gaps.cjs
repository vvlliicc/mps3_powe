// Static cross-sections of BL exterior paint after mesh generation.
// 100 mm per scene unit. No access to the generator's sampling functions.
const path=require('node:path'), es=require('esbuild'), assert=require('node:assert/strict')
const source=es.buildSync({
 stdin:{contents:"import './src/bl/skin.js';import {finish} from './src/bl/kit.js';finish();export {models,paint} from './src/bl/kit.js'",resolveDir:process.cwd()},
 bundle:true,platform:'node',format:'cjs',write:false,alias:{three:path.resolve('src/lib/three.module.min.js')}
}).outputFiles[0].text
const mod={}
Function('module',source)(mod)
const {models,paint}=mod.exports
// ESI v17. Read these same keys back from the HTML with esi-review.py.
const ranges={
 "07964":{"a":[2.5,4.5],"b":[-1,1],"c":[2.5,4.5],"d":[-1,1],"e":[2.5,4.5],"f":[-1,1]},
 "07974":{"a":[5,7],"b":[-2,0],"c":[3,6],"d":[-1.4,1.6],"e":[2.5,6.5],"f":[-0.9,3],"g":[4,8]},
 "11660":{"a":[-2.8,0.8],"b":[-1.2,1.2]},
 "11661":{"a":[3,6],"b":[1.9,5.1],"c":[2.5,4.9]}
}
const readings={}
function measure(fig,key,mm,where) {
 const [lo,hi]=ranges[fig][key]
 ;(readings[fig+'.'+key]??=[]).push(mm)
 assert(Number.isFinite(mm) && mm>=lo && mm<=hi,where+' '+fig+'.'+key+' measured '+mm+' mm outside '+lo+' to '+hi)
}
// Interpolate all indexed triangle edges crossing the test plane, including
// shared vertices. Exclude dark trims, rubber channels, and simulated seams.
function edge(id,axis,value,score) {
 const node=models.body.getObjectByName(id)
 let best=-Infinity, pt
 for(const {geometry:g,material} of node.children){
  if(material!==paint)continue
  const xyz=g.attributes.position.array, ix=g.index.array
  for(let k=0;k<ix.length;k+=3){
   for(let m=0;m<3;m++){
    const a=3*ix[k+m],b=3*ix[k+(m+1)%3]
    const low=xyz[a+axis],high=xyz[b+axis]
    if((low-value)*(high-value)>0||low===high)continue
    const t=(value-low)/(high-low)
    const p=[0,1,2].map(i=>xyz[a+i]+t*(xyz[b+i]-xyz[a+i]))
    const rank=score(p)
    if(rank>best){pt=p;best=rank}
   }
  }
 }
 assert(pt,id+' not found in plane '+axis+' at '+value)
 return pt
}
// The cut coordinates are in dm. Keep the two workshop sections
// distinct and sample each at 2.5 mm intervals on both wings.
const stations25=(a,b)=>Array.from({length:(b-a)*40+1},(_,i)=>a+i/40)
for(const side of ['L','R']){
 const sign=side==='L'?1:-1
 const joints=[['fender','frontDoor','a','b'],['frontDoor','rearDoor','c','d'],['rearDoor','quarter','e','f']]
 for(const [front,rear,a,b] of joints){
  // Beltline section below the handle and above the rocker.
  for(const y of [4.8,5.3,5.8,6.3,6.8,7.3]){
   const A=edge(front+side,1,y,p=>-p[2])
   const B=edge(rear+side,1,y,p=>p[2])
   const where=side+' '+front+'/'+rear+' y='+y
   measure('07964',a,(A[2]-B[2])*100,where)
   measure('07964',b,(B[0]-A[0])*sign*100,where)
  }
 }
 // The service sketch distinguishes the leading end of this joint
 // (beside the lamp) from the section farther back on the wing.
 for(const z of [...stations25(-3,4),...stations25(4.5,7.5)]){
  // Select the top edge rather than the return folded under the hood.
  const A=edge('hood',2,z,p=>p[0]*sign+.002*p[1])
  const B=edge('fender'+side,2,z,p=>-p[0]*sign)
  measure('11661',z>4?'b':'c',(B[0]-A[0])*sign*100,side+' z='+z)
  measure('11660',z>4?'a':'b',(A[1]-B[1])*100,side+' z='+z)
 }
 // B–B is oblique in plan. Resolve opening and flushness against a local
 // tangent on the fixed panel. C–C gives a transverse gap and normal step.
 for(const [fixed,stations] of [['quarter'+side,[11,11.5,12,12.5,13]],['bumperR',[6.1,6.4,6.7,7,7.3]]]){
  for(const y of stations) {
   const lateral=p=>p[0]*sign
   const A=edge(fixed,1,y,p=>lateral(p)>0?-lateral(p):-Infinity)
   const B=edge('hatch',1,y,lateral)
   const C=edge(fixed,1,y,p=>lateral(p)>lateral(A)+.03?-Math.abs(lateral(p)-lateral(A)-.12):-Infinity)
   const dx=lateral(C)-lateral(A), dz=C[2]-A[2], length=Math.hypot(dx,dz)
   assert(length>0&&length<.4,'Adjacent painted edge needed for '+fixed)
   const w=100*(lateral(A)-lateral(B)), depth=100*(A[2]-B[2])
   const upper=fixed!=='bumperR', where=side+' '+fixed+' y='+y
   measure('07974',upper?'c':'e',upper?(w*dx+depth*dz)/length:w,where)
   measure('07974',upper?'d':'f',(depth*dx-w*dz)/length,where)
  }
 }
}
for(const x of stations25(-2.7,2.7)){
 const top=edge('hood',0,x,p=>p[2]+.001*p[1])
 const bottom=edge('bumperF',0,x,p=>p[1])
 measure('11661','a',(top[1]-bottom[1])*100,'hood x='+x)
}
for(const x of [-2.7,-1.5,0,1.5,2.7]){
 const roof=edge('roof',0,x,p=>-p[2])
 const head=edge('hatch',0,x,p=>p[2])
 measure('07974','a',(roof[2]-head[2])*100,'roof x='+x)
 measure('07974','b',(head[1]-roof[1])*100,'roof x='+x)
 const lip=edge('hatch',0,x,p=>-p[1])
 const shelf=edge('bumperR',0,x,p=>p[1])
 measure('07974','g',(lip[1]-shelf[1])*100,'hatch x='+x)
}
assert.equal(Object.keys(readings).length,Object.values(ranges).reduce((n,table)=>n+Object.keys(table).length,0))
console.log('BL sampled panel sections in mm')
for(const [key,v] of Object.entries(readings))
 console.log(key,v.length,Math.min(...v).toFixed(3),Math.max(...v).toFixed(3))
// A gap check alone cannot catch a sharp reflection across a wing.
// Last paint patch = upper wing, from bonnet seam to arch. The angle
// is a mesh continuity guard only. It has no Mazda service tolerance.
for(const id of ['fenderL','fenderR']){
 const {position:p,uv}=models.body.getObjectByName(id).children.find(c=>c.material===paint).geometry.attributes
 const stride=55, start=p.count-stride*181
 const step=(i,j)=>[p.getX(i)-p.getX(j),p.getY(i)-p.getY(j),p.getZ(i)-p.getZ(j)]
 let worst=0,join=0
 for(let row=1;row<180;row++)for(let col=0;col<stride;col++){
  const i=start+row*stride+col
  assert(Math.abs(uv.getX(i)-col/54)<1e-5&&Math.abs(uv.getY(i)-row/180)<1e-5,id+' check upper wing grid')
  const a=step(i,i-stride),b=step(i+stride,i)
  const dot=a.reduce((sum,v,k)=>sum+v*b[k],0)/(Math.hypot(...a)*Math.hypot(...b))
  const degrees=Math.acos(Math.min(1,Math.max(-1,dot)))*180/Math.PI
  worst=Math.max(worst,degrees)
  if(row===90&&col===54)join=degrees
 }
 console.log(id,'upper wing peak turn',worst.toFixed(2),'deg, outer join',join.toFixed(2),'deg')
 assert(worst<4&&join<2,id+' discontinuity over the headlamp')
}
// The quarter returns around the wheel. A folded patch here can look
// correct in profile while hiding overlapping triangles at an oblique angle.
for(const id of ['quarterL','quarterR']) {
 const g=models.body.getObjectByName(id).children.find(c=>c.material===paint).geometry
 const p=g.attributes.position.array,ix=g.index.array
 // Test the initial three outer grids only. Arch returns are perpendicular.
 const count=(12*69+68*69+40*(96+69))*6
 assert(count<ix.length)
 for(let k=0;k<count;k+=3){
  const a=3*ix[k],b=3*ix[k+1],c=3*ix[k+2]
  const area=(p[b+2]-p[a+2])*(p[c+1]-p[a+1])-(p[c+2]-p[a+2])*(p[b+1]-p[a+1])
  assert(area>0,id+' folded at x/y/z '+Array.from(p.slice(a,a+3)))
 }
}
