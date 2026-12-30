// 2007 US Mazdaspeed3, L3 with TC. Static geometry only.
// Mazda powertrain view https://news.mazdausa.com/download/2007_ms3-engine-2.jpg
// 2007 show photo https://auta5p.eu/vystavy/lipsko_2007/lipsko_009b.jpg
// Installed trim https://cdn.dealrimages.com/A4/7U/QW/R1ATH0EZ0ESMEL.jpg?h=1000
// Exact workshop links are resolved from workshop.json below. The photo
// references guide appearance. They do not establish factory dimensions.
'use strict'
const assert=require('node:assert/strict')
const path=require('node:path')
const book=require('../src/mps/workshop.json')
const moduleData={}
Function('module',require('esbuild').buildSync({
 stdin:{contents:`
  import './src/bl/family.js'
  import {finish} from './src/bl/kit.js'
  finish()
  export {T,parts,models} from './src/bl/kit.js'
  export {MeshBVH} from './src/lib/three-mesh-bvh.module.js'
 `,resolveDir:process.cwd()},
 alias:{three:path.resolve('src/lib/three.module.min.js')},bundle:true,platform:'node',format:'cjs',write:false
}).outputFiles[0].text)(moduleData)
const {T,models,parts,MeshBVH}=moduleData.exports
const page=(key,section,rows,figures)=>{
 const p=parts['bk_'+key]
 assert.equal(p.section,section,key+' procedure')
 assert.equal(p.manual,book.base.bk+book.pages.bk[section],key+' service link')
 assert.deepEqual(p.drawingRows,rows,key+' drawing rows')
 for(const id of figures)assert(book.figures.bk[section].includes(String(id)),key+' missing drawing '+id)
}
page('airbox','intake',[1,3,4,5,6,7],[374734827,374762280,374825691])
page('maf','intake',[2],[374734827])
page('batteryLid','batteryService',[1],[652032714,652042562,652044807,652047786,652056441,652059193])
assert.deepEqual(parts.bk_batteryLead.connects,['battery','relay'])
assert.deepEqual(parts.gg_airbox.drawingRows,[1])
const groups=new Map(Object.entries(parts).filter(([id,p])=>p.vehicle==='bk'&&!p.sectionOnly).map(([id,p])=>
 [p.key,models[p.file].getObjectByName(id).children]))
const tree=g=>g.boundsTree??=new MeshBVH(g,{indirect:true})
const bounds=g=>{if(!g.boundingBox)g.computeBoundingBox();return g.boundingBox}
const cross=require('./bl-triangles.cjs')(T)
const I=new T.Matrix4(),line=new T.Line3()
// Check all intersections on each altered group. These regions bound the
// reconstructed seats in 100 mm units. They are not workshop tolerances.
const hooks=[3.221,5.227].flatMap(x=>[-3.233,-1.663].map(z=>[x,7.941,z,.132]))
const seats={
 airbox:{upperPanel:[[5.146,7.065,6.14,.174]],maf:[[4.759,7.1,2.819,.323]],suction:[[4.732,6.302,2.688,.435]]},
 maf:{airbox:[[4.759,7.1,2.819,.323]]},
 batteryLid:{battery:hooks},
 battery:{batteryLid:hooks,batteryLead:[[3.758,7.816,-1.866,.531]]},
 batteryLead:{battery:[[3.758,7.816,-1.866,.531]],relay:[[5.404,7.25,1.833,.191]]},
 relay:{batteryLead:[[5.404,7.25,1.833,.191]]}
}
for(const [key,ports] of Object.entries(seats)){
 const found=new Set()
 for(const [other,objects] of groups){
  if(other===key)continue
  for(const {geometry:a} of groups.get(key))for(const {geometry:b} of objects){
   if(!bounds(a).intersectsBox(bounds(b)))continue
   tree(a).bvhcast(tree(b),I,{intersectsTriangles:(s,t)=>{
    if(!cross(s,t,null,line))return false
    for(const pt of [line.start,line.end]){
     const seat=ports[other]?.find(([x,y,z,r])=>pt.distanceTo(new T.Vector3(x,y,z))<r)
     assert(seat,key+' unexpected contact with '+other+' at '+pt.toArray())
     found.add(seat)
    }
    return false
   }})
  }
 }
 for(const [other,list] of Object.entries(ports))for(const seat of list)assert(found.has(seat),key+' missing contact with '+other)
}
const probe=(part,p,axis,far)=>new T.Raycaster(new T.Vector3(...p),new T.Vector3(...axis),0,far).intersectObjects(groups.get(part),false)
const down=[0,-1,0]
// Check both shoulders outside the bolt head. Leaving just a screw
// touching the panel cannot substitute for the folded strap end.
for(const x of [5.062,5.229]){
 const seat=probe('airbox',[x,7.48,6.172],down,.474)
 assert(seat.length&&seat[0].point.y>7.065,'374825691 missing strap shoulder')
}
// The battery grip opens through the top. A dark decal must not pass.
for(const x of [3.91,4.274,4.652])assert(!probe('batteryLid',[x,8.63,-1.703],down,.69).length,'blocked battery grip')
for(const x of [3.693,4.902])assert(probe('batteryLid',[x,8.63,-1.703],down,.69).length,'missing grip rim')
// Check the raised crest and both sloping shoulders by raycasting the lid.
const roof=x=>probe('airbox',[x,8.37,3.32],down,2.3)[0].point.y
assert(roof(4.737)>roof(3.778)+.17&&roof(4.737)>roof(5.739)+.25,'upper air cleaner profile')
// The fresh-air opening must have a recessed well under its cap.
assert(!probe('airbox',[4.556,6.49,5.406],down,.35).length,'duct capped at the lip')
assert(probe('airbox',[4.556,6.49,5.406],[0,1,0],.232).length,'missing intake cover')
const folds=groups.get('airbox').find(m=>m.material.color.getHex()===0xdac8a6)?.geometry
assert(folds,'374762280 item 4 missing filter')
const d=bounds(folds).getSize(new T.Vector3())
assert(d.x>2&&d.z>1.8&&d.y>.1,'pleat envelope')
const stock=folds.attributes.position
let changes=0
for(let i=1;i<stock.count;i++)if(Math.abs(stock.getY(i)-stock.getY(i-1))>.1)changes++
assert(changes>50,'missing filter folds')
for(const z of [-2.67,-2.134]){
 const levels=probe('battery',[2.852,8.66,z],down,.75).map(hit=>hit.point.y)
 assert(levels.some(y=>y>8.35)&&levels.some(y=>y>8.1&&y<8.3),'652032714 PCM cover and plugs')
}
const corrugations=groups.get('batteryLead').find(m=>m.material.color.getHex()===0x26292c)
assert(corrugations&&corrugations.geometry.attributes.position.count>1300,'missing lead sleeve')
console.log('BK L3 turbo · air cleaner, intake cover, strap, MAF, four battery clips, PCM cover, connector shells and protected lead. Static surfaces only.')
