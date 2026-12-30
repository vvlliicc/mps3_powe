// BL closed roof in model space. All distances in reports use mm.
// The threshold is a mesh regression tolerance, not a factory specification.
// Checks vertices of the upper parts and the contact of key mating surfaces.
// It cannot establish the clearances between vertices or during hatch motion.
'use strict'
const assert=require('node:assert/strict'),path=require('node:path')
const es=require('esbuild')
const source=es.buildSync({
 stdin:{contents:"import './src/bl/skin.js';import './src/bl/body.js';import './src/bl/esi-body.js';import {finish} from './src/bl/kit.js';finish();export {models,T,paint,seal,seam} from './src/bl/kit.js'",resolveDir:process.cwd()},
 bundle:true,platform:'node',format:'cjs',write:false,alias:{three:path.resolve('src/lib/three.module.min.js')}
}).outputFiles[0].text
const mod={}
Function('module',source)(mod)
const {models,T,paint,seal,seam}=mod.exports
const node=id=>models.body.getObjectByName(id)||models.cabin.getObjectByName(id)
const vec=(g,i)=>new T.Vector3().fromBufferAttribute(g.attributes.position,i)
const crossing=require('./bl-triangles.cjs')(T)
const key=(x,z)=>Math.floor(x*2)*256+Math.floor(z*2)
const ids=['roof','windshield','backWindow','hatch',...['quarter','Cpillar','Bpillar','doorGlassF','doorGlassR','quarterGlass','frameR'].flatMap(id=>[id+'L',id+'R'])]
function triangles(id,external=false){
 const out=[]
 for(const {geometry:g,material} of node(id).children){
  // Skip the aerial and the trim above the main panel. Include the recessed
  // gasket at the upper liftgate seam in the vertical projection.
  if(external&&['roof','hatch','quarterL','quarterR'].includes(id)&&
     material!==paint&&material!==seam&&!(id!=='roof'&&material===seal))continue
  for(let k=0;k<g.index.count;k+=3){
   const t=new T.Triangle(...[0,1,2].map(i=>vec(g,g.index.getX(k+i))))
   const {min,max}=new T.Box3().setFromPoints([t.a,t.b,t.c])
   if(max.y>=8)out.push({t,min,max})
  }
 }
 return out
}
function bins({min,max},f){
 for(let x=Math.floor(min.x*2);x<=Math.floor(max.x*2);x++)
  for(let z=Math.floor(min.z*2);z<=Math.floor(max.z*2);z++)
   if(f(x*256+z))return true
 return false
}
function index(groups,external=false){
 const grid=new Map()
 for(const id of groups)for(const tri of triangles(id,external))bins(tri,k=>{
  if(!grid.has(k))grid.set(k,[])
  grid.get(k).push(tri.t)
 })
 return grid
}
const skin=index(ids,true),point=new T.Vector3(),ray=new T.Ray()
ray.direction.set(0,-1,0)
function height(x,z){
 ray.origin.set(x,17,z)
 let y=-Infinity
 for(const {a,b,c} of skin.get(key(x,z))||[])
  if(ray.intersectTriangle(a,b,c,false,point))y=Math.max(y,point.y)
 return y
}
const bows=['bl65','bl66','bl67','bl68','bl69','bl70']
const frames=['bl30','bl31','bl33','bl36','bl37','bl38','bl39','bl40','bl42','bl45','bl46','bl50',...bows]
const seats=['mirrorCab','autoLightSensor','hatchHinge','hatchStay']
let count=0,maxIntrusion=0
for(const id of [...frames,...seats,'roofDome','vanityLights']){
 let n=0,worst=Infinity,where
 for(const {geometry:g} of node(id).children){
  const pos=g.attributes.position
  for(let i=0;i<pos.count;i++){
   const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i)
   if(y<11.9)continue
   const mm=100*(height(x,z)-y)
   if(mm<worst){worst=mm;where=[x,y,z]}
   n++
  }
 }
 assert(n>0&&Number.isFinite(worst),id+' misses outer skin near '+where)
 assert(worst>=(seats.includes(id)?-.1:0),id+' above skin near '+where+' by '+(-worst).toFixed(3)+' mm')
 count+=n;maxIntrusion=Math.max(maxIntrusion,-worst)
 if(bows.includes(id)||seats.includes(id))console.log(id,n,'vertices, closest vertical offset',worst.toFixed(3),'mm')
}
const seen=new Map()
function contact(a,b,s=0){
 if(!seen.has(b))seen.set(b,index([b]))
 const grid=seen.get(b)
 for(const tri of triangles(a)){
  if(s===1&&tri.max.x<0||s===-1&&tri.min.x>0)continue
  if(bins(tri,k=>grid.get(k)?.some(t=>crossing(tri.t,t))))return true
 }
 return false
}
for(const [a,b] of [...bows.map(x=>[x,'bl38']),['hatchHinge','bl70'],['hatchHinge','hatch'],
 ['hatchStay','bl50'],['hatchStay','bl46'],['hatchStay','bl70'],['hatchStay','hatch'],['vanityLights','bl65']])
 for(const s of [-1,1])assert(contact(a,b,s),a+' misses '+b+' on side '+s)
for(const id of ['autoLightSensor','mirrorCab'])assert(contact(id,'windshield'),id+' misses windshield')
for(const [a,b] of [['autoLightSensor','mirrorCab'],['vanityLights','windshield'],['hatchHinge','backWindow'],['bl33','roof']])
 assert(!contact(a,b),a+' interferes with '+b)
console.log('BL upper fit',count,'vertices, greatest overlap',maxIntrusion.toFixed(3),'mm')
