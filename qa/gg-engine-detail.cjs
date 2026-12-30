// 2006 Mazdaspeed6, L3 with TC. Measure the indexed surfaces that ship,
// in mm. Axis locations only locate samples in the separate section view.
'use strict'
const assert=require('node:assert/strict')
const es=require('esbuild'),path=require('node:path')
const src=es.buildSync({stdin:{contents:`
 import './src/bl/family.js'
 import {finish} from './src/bl/kit.js'
 finish()
 export {T,models,parts} from './src/bl/kit.js'
 export {MeshBVH} from './src/lib/three-mesh-bvh.module.js'
`,resolveDir:process.cwd()},alias:{three:path.resolve('src/lib/three.module.min.js')},bundle:true,platform:'node',format:'cjs',write:false})
const out={}
Function('module',src.outputFiles[0].text)(out)
const {T,models,parts,MeshBVH}=out.exports
const cross=require('./bl-triangles.cjs')(T)
function group(k){
 const obj=models.body.getObjectByName('gg_'+k)
 assert(obj?.children.length,k)
 for(const m of obj.children)assert(m.geometry.index?.count,k+' not indexed')
 return obj
}
function vertices(k){
 return group(k).children.flatMap(({geometry:g})=>{
  const p=g.attributes.position
  return Array.from(new Set(g.index.array),i=>[p.getX(i)*100,p.getY(i)*100,p.getZ(i)*100])
 })
}
function expect(value,lo,hi,label){
 assert(value>=lo-.0003&&value<=hi+.0003,label+' '+value+' outside '+lo+'–'+hi+' mm')
}
const V=p=>new T.Vector3(...p)
function ray(k,origin,dir){
 const hits=new T.Raycaster(V(origin).multiplyScalar(.01),V(dir)).intersectObject(group(k),true)
 assert(hits.length,k+' missing wall at '+origin)
 return hits[0].point.multiplyScalar(100).toArray()
}
const axes=[-240.45,-138.55,-36.65,65.25],sides=[-1,1]
for(const [i,x] of axes.entries()){
 const key='piston'+(i+1),skirt=vertices(key)
 const level=Math.min(...skirt.map(p=>p[1]))+10
 const deck=ray('block',[x+47,600,89.4],[0,-1,0])[1]
 // Cylinder Block Inspection, step 2. Measure two perpendicular diameters
 // 42 mm down and ensure that the centre is open throughout the barrel.
 // Check the separate sleeve and casting surfaces between the axes.
 // This is a display regression bound only, never a Mazda tolerance.
 for(let j=0;j<8;j++){
  const a=(j+.13)*Math.PI/4
  const wallHits=new T.Raycaster(V([x,deck-42,89.4]).multiplyScalar(.01),V([Math.cos(a),0,Math.sin(a)]),0,.48).intersectObject(group('block'),true)
  assert.equal(wallHits.length,2,'GG liner and cast seat '+i+' probe '+j)
  assert(wallHits[1].distance-wallHits[0].distance>.02,'Overlapping GG liner walls')
 }
 const bore=axis=>sides.reduce((sum,s)=>{
  const p=ray('block',[x,deck-42,89.4],axis===0?[s,0,0]:[0,0,s])
  return sum+s*p[axis]
 },0)
 assert(!new T.Raycaster(V([x*.01,6,.894]),V([0,-1,0]),0,2).intersectObject(group('block'),true).length,'capped liner '+i)
 for(const d of [0,2])expect(bore(d),87.5,87.53,'bore '+i+' axis '+d)
 // Piston Inspection, steps 1–2. Measure the thrust direction independently
 // of section height. This is a diameter difference, not an installed sweep.
 const skirtOD=sides.reduce((sum,s)=>sum+s*ray(key,[x,level,89.4+s*48],[0,0,-s])[2],0)
 expect(skirtOD,87.465,87.495,'skirt '+i)
 expect(bore(2)-skirtOD,.025,.045,'diametral difference '+i)
}
const points=vertices('valves')
let checked=0
for(const x of axes)for(const k of sides)for(const s of sides){
 // Resolve the local axis from the cam station and the valve inclination.
 const cx=x+k*19.8,cy=789,cz=89.4+s*37.4
 const c=Math.cos(.155),a=s*Math.sin(.155),intake=s>0
 const local=[]
 for(const [u,v,w] of points){
  const r=Math.hypot(u-cx,(w-cz)*c-(v-cy)*a)
  if(r<17)local.push({r,t:(v-cy)*c+(w-cz)*a})
 }
 const span=q=>Math.max(...q)-Math.min(...q)
 const levels=(radius,tol=.00025)=>local.filter(p=>Math.abs(p.r-radius)<tol).map(p=>p.t)
 // Valve, Valve Guide Inspection, steps 2–5. Compare the stem and guide
 // by separate radial bands to avoid confusing the stem with its oil seal.
 const min=Math.min(...local.map(p=>p.t))
 const stem=local.filter(p=>p.t< -18&&p.r>2.98&&p.r<2.995)
 assert(stem.length>=64,'stem rim missing')
 const stemD=2*Math.max(...stem.map(p=>p.r)),tip=Math.max(...stem.map(p=>p.t))
 expect(tip-min,...(intake?[102.99,103.79]:[104.25,105.05]),'length')
 expect(stemD,...(intake?[5.970,5.985]:[5.965,5.98]),'stem')
 const guide=local.filter(p=>p.r>3.004&&p.r<3.02&&p.t< -39)
 assert(guide.length>=64,'guide missing')
 const guideD=2*Math.min(...guide.map(p=>p.r))
 expect(guideD,6.009,6.039,'guide')
 expect(guideD-stemD,...(intake?[.024,.069]:[.029,.074]),'guide difference')
 // Valve Spring Inspection step 1. Check the actual outer turns including
 // wire thickness, independently from the two seat planes.
 const spring=levels(10.7)
 assert(spring.length>=280,'missing spring wire')
 expect(span(spring),37.90,37.90,'installed spring envelope')
 expect(Math.min(...levels(13.4).filter(t=>t> -45))-Math.max(...levels(14.2)),37.90,37.90,'seat distance')
 // Tappet Inspection, step 2.
 const bucket=local.filter(p=>p.t> -42&&p.r>15)
 assert(bucket.length>=60,'missing tappet')
 expect(2*Math.max(...bucket.map(p=>p.r)),30.970,30.980,'tappet')
 checked++
}
assert.equal(checked,16)
const tree=g=>g.boundsTree??=new MeshBVH(g,{indirect:true})
const matrix=new T.Matrix4()
function touch(a,b){
 return group(a).children.some(({geometry:g})=>group(b).children.some(({geometry:h})=>{
  g.computeBoundingBox()
  h.computeBoundingBox()
  return g.boundingBox.intersectsBox(h.boundingBox)&&tree(g).bvhcast(tree(h),matrix,{intersectsTriangles:(a,b)=>cross(a,b)})
 }))
}
const joints=['block/head','head/manifold','head/hotManifold','head/pumpHP','pumpHP/pressureLine','airbox/resonator','airbox/suction','manifold/swirl','manifold/swirlSolenoid','swirl/swirlSolenoid','heatLower/hotManifold']
for(const i of [1,2,3,4])joints.push('head/plug'+i,'head/injector'+i)
for(const pair of joints)assert(touch(...pair.split('/')),'no indexed joint '+pair)
const separate=['heatLower/heaterReturn','heatLower/snail','block/transfer','head/tbFeed','airbox/clutchSlave','resonator/rails']
for(const pair of separate)assert(!touch(...pair.split('/')),'intersecting '+pair)
for(const [key,row] of [['swirl',3],['swirlSolenoid',4],['heatLower',8],['resonator',2]]){
 assert.deepEqual(parts['gg_'+key].drawingRows,[row])
 assert(!parts['bk_'+key]?.vehicle||parts['bk_'+key].vehicle==='bk')
}
console.log('GG · 8 bore diameters, 4 skirt differences, 16 stationary valve assemblies, '+joints.length+' static joints, '+separate.length+' exclusions')
