// Run with node qa/body-positions.cjs. qa/esi-review.py separately reads the
// local ESI archive. This test exercises the actual merged BL meshes so a
// legend link cannot pass simply by creating an empty selection group.
const assert=require('node:assert/strict')
const path=require('node:path')
const {buildSync}=require('esbuild')
const root=path.resolve(__dirname,'..')
const js=buildSync({stdin:{resolveDir:root,contents:`
 export * from './src/bl/exportData.js'
 export {MeshBVH} from './src/lib/three-mesh-bvh.module.js'`},
 alias:{three:path.resolve(root,'src/lib/three.module.min.js')},
 platform:'node',format:'cjs',bundle:true,write:false}).outputFiles[0].text
const bundle={}
Function('module',js)(bundle)
const {T,MeshBVH,parts,models,callouts}=bundle.exports
const targets=require('../src/bl/esi-targets.json')
const crossing=require('./bl-triangles.cjs')(T)
const transform=new T.Matrix4(),mesh={},bounds={}
for(const [id,p] of Object.entries(parts)){
 if(p.vehicle)continue
 const node=models[p.file].getObjectByName(id)
 bounds[id]=new T.Box3().setFromObject(node)
 mesh[id]=node.children.map(m=>m.geometry)
}
// A single positive intersection somewhere on a two-sided group can mask
// a detached part on the other side. Require a witness for each side.
const tree=g=>g.boundsTree??=new MeshBVH(g,{maxLeafSize:12})
function contact(a,b,side=0){
 if(!bounds[a].intersectsBox(bounds[b]))return false
 for(const f of mesh[a])for(const g of mesh[b]){
  if(!f.boundingBox.intersectsBox(g.boundingBox))continue
  if(tree(f).bvhcast(tree(g),transform,{intersectsTriangles(t,u){
   if(!side)return crossing(t,u)
   const hit=new T.Box3()
   return crossing(t,u,hit)&&(side===1?hit.min.x>0:hit.max.x<0)
  }}))return true
 }
 return false
}
const items=new Set(),refs=new Set()
let pairCount=0
function plate(fig,article){
 return (position,id,mates,both=false)=>{
  const ref=fig+':'+position,slot=callouts[ref],p=parts[id]
  assert(slot&&!slot.group&&slot.article===article&&slot.digest===targets[ref][2],ref)
  assert(slot.ids.includes(id)&&p.serviceDetail&&!p.vehicle,id)
  assert(p.esi.some(row=>row.fig===fig&&row.n===position&&row.url.endsWith('/'+article+'.html')),id)
  assert(!items.has(id)&&!bounds[id].isEmpty()&&mesh[id].length,id)
  for(const g of mesh[id]){
   assert(g.index.count>=3&&g.attributes.position.array.every(Number.isFinite),id)
   assert(g.attributes.normal.array.every(Number.isFinite),id)
  }
  for(const mate of mates.split(' '))for(const side of both?[-1,1]:[0]){
   const host=mate.replace('*',side===1?'L':'R')
   assert(contact(id,host,side),id+' lacks a surface contact with '+host+' on side '+side)
   pairCount++
  }
  items.add(id)
  refs.add(ref)
 }
}
const f=plate('am3zzw00008337','id091000800400')
f(1,'guardScrewA','bumperGuard bumperAirGuide',true)
f(2,'bumperGuard','bumperAirGuide',true)
f(3,'bumperClipB','bumperF bumperAirGuide',true)
f(4,'guideScrewC','bumperAirGuide',true)
f(5,'bumperAirGuide','bumperClipB bumperSealPlate',true)
f(6,'sealPlateScrewD','bumperSealPlate bumperAirGuide',true)
f(7,'bumperSealPlate','bumperAirGuide',true)
f(8,'rearMeshScrewE','bumperF smile bumperSealPlate',true)
f(10,'airdamScrewF','bumperF smile',true)
f(12,'frontMeshClipG','bumperF smile',true)
const r=plate('am3uuw00005464','id091000800800')
r(1,'rearCornerClipA','rearCornerBracket',true)
r(2,'rearCornerBracket','bumperR',true)
r(3,'reflectorScrewB','reflector* bumperR',true)
const d=plate('am3zzw00010331','id091100520000')
d(2,'frontDoorCarrier','frontDoor*',true)
d(3,'rearCheck','rearDoorCarrier bl40',true)
d(4,'rearHinge','rearDoor* bl40',true)
d(5,'frontDoorPad','frontDoorCarrier',true)
d(6,'frontCheck','frontDoorCarrier bl32',true)
d(7,'frontHinge','frontDoor* bl32',true)
d(8,'rearDoorCarrier','rearDoor*',true)
d(10,'hatchStay','hatch bl52',true)
d(11,'hatchHinge','hatch bl70',true)
const e=plate('am3zzw00011637','id091800800100')
e(1,'autoLightSensor','windshield')
e(6,'hidBallast','light*',true)
e(8,'numberPlateLights','bumperR diffuser',true)
e(11,'rearLevelLink','subR armRR')
const c=plate('am3zzw00010320','id091800800100')
c(1,'levelWheel','dash')
c(2,'adaptiveOff','dash')
c(3,'roofDome','bl67')
c(4,'windowAccent','frontDoorCarrier',true)
c(4,'consoleAccent','lamp')
c(5,'vanityLights','bl65',true)
c(7,'hazardButton','dash')
c(8,'keyLamp','ignition')
c(9,'adaptiveModule','dash')
c(10,'gloveLamp','dash')
c(11,'lightStalk','columnSwitch')
c(12,'anglePickup','columnSwitch')
c(13,'columnSwitch','column')
c(15,'cargoLight','bl54')

assert.equal(refs.size,39)
for(const id of ['bumperF','frontBadge'])assert(!contact('bumperAirGuide',id),'Air guide breaks through '+id)
assert.equal(items.size,40)
assert(!callouts['am3zzw00010320:14'],'Sedan luggage lamp on the hatchback')
assert(parts.levelWheel.alternative&&parts.keyLamp.alternative)
assert(bounds.lightStalk.min.x>bounds.column.max.x,'LHD light switch must be on the left')
for(const ref of refs)for(const id of callouts[ref].ids)assert(items.has(id),ref+' unexpected part '+id)
let screened=0
for(const id of items)for(const other of Object.keys(mesh)){
 if(!other.startsWith('wire_')&&!['wheelSteer','filterCabin','blower','evaporator','backWindow','hood','tyreRL','tyreRR'].includes(other))continue
 if(!bounds[id].intersectsBox(bounds[other]))continue
 assert(!contact(id,other),id+' crosses '+other)
 screened++
}
console.log(`BL 5HB body and lamps · ${refs.size} ESI positions, ${items.size} groups, ${pairCount} mounting contacts, ${screened} interference candidates clear. Static mesh checks only.`)
