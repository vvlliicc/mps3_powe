// Six BL workshop drawings (2.3 DISI and non-UK PCM). This checks the
// static reconstruction. It does not establish physical fit or continuity.
const assert=require('node:assert/strict')
const path=require('node:path')
const es=require('esbuild')
const root=path.resolve(__dirname,'..')
const src=es.buildSync({stdin:{resolveDir:root,contents:`
 export * from './src/bl/exportData.js'
 export {MeshBVH} from './src/lib/three-mesh-bvh.module.js'`},
 alias:{three:path.resolve(root,'src/lib/three.module.min.js')},
 platform:'node',format:'cjs',bundle:true,write:false}).outputFiles[0].text
const bundle={}
Function('module',src)(bundle)
const {T,parts,models,callouts,circuits,MeshBVH}=bundle.exports
const reference=require('../src/bl/esi-targets.json')
const crossing=require('./bl-triangles.cjs')(T)
const identity=new T.Matrix4(),groups={},bounds={}
for(const [id,p] of Object.entries(parts)){
 if(p.vehicle)continue
 const node=models[p.file].getObjectByName(id)
 groups[id]=node.children.map(c=>c.geometry)
 bounds[id]=new T.Box3().setFromObject(node)
}
const tree=g=>g.boundsTree??=new MeshBVH(g,{maxLeafSize:12})
const hits=new Map()
function touches(a,b){
 if(!bounds[a].intersectsBox(bounds[b]))return false
 const key=[a,b].sort().join('/')
 if(!hits.has(key))hits.set(key,groups[a].some(g=>groups[b].some(h=>
  g.boundingBox.intersectsBox(h.boundingBox)&&tree(g).bvhcast(tree(h),identity,{intersectsTriangles:(t,u)=>crossing(t,u)}))))
 return hits.get(key)
}
const named=new Set(),checked=new Set()
function drawing(fig,article,positions){
 for(const [n,id] of Object.entries(positions)){
  const ref=fig+':'+n,slot=callouts[ref],ids=[id].flat()
  assert(slot&&slot.article===article&&slot.digest===reference[ref][2],ref)
  assert.equal(slot.group,Array.isArray(id),ref+' assembly type')
  assert.deepEqual([...slot.ids].sort(),[...ids].sort(),ref)
  checked.add(ref)
  if(slot.group)continue
  assert(!named.has(id)&&parts[id].serviceDetail&&groups[id].length&&!bounds[id].isEmpty(),id)
  assert(parts[id].esi.some(r=>r.fig===fig&&r.n===Number(n)&&r.url.endsWith('/'+article+'.html')),id)
  for(const g of groups[id]){
   assert(g.index.count>0&&g.attributes.position.array.every(Number.isFinite),id)
   assert(g.attributes.normal.array.every(Number.isFinite),id)
  }
  named.add(id)
 }
}
drawing('am3uuw00006092','id011709800200',{1:'genBLDuct',2:'genBLBracket',3:'genBLOutput'})
drawing('am3uuw00006094','id011709800400',{
 1:['alternator','genBLRotor','genBLBearing','genBLFront'],
 2:['genBLHeatShield','genBLStator','genBLRectifier','genBLRegulator','genBLRear'],
 4:'genBLRotor',5:'genBLBearing',6:'genBLFront',7:'genBLHeatShield',8:'genBLStator',9:'genBLRectifier',10:'genBLRegulator',11:'genBLRear'})
drawing('am3zzw00015598','id011910104500',{
 2:'startBLShims',3:'startBLRear',4:'startBLBrushes',5:'startBLArmature',6:'startBLYoke',7:'startBLPlanets',
 8:'startBLFront',9:'startBLLever',10:'startBLPinion',11:'startBLInternal',12:'startBLShaft'})
drawing('am3uuw00006108','id011910800200',{1:'startBLBracket',3:'startBLFeed'})
drawing('am3zzw00012318','id011709800500',{7:'pcmBLBolts',8:'pcmBLGuard1',10:'pcmBLLoom'})
drawing('am3zzw00011789','id0140e5802400',{1:'pcmBLGuard2',3:'pcmBLMount'})
assert.equal(checked.size,31)
assert.equal(named.size,29)
assert.equal(parts.pcmBLBolts.spare,true,'cover bolts only on equipped cars')

// Every subpart must have a contact path to its own assembly. The positive
// list for the leads includes the clips as well as both terminal hosts.
const joins={
 genBLDuct:'genBLRear',genBLBracket:'genBLRear',genBLOutput:'genBLBracket genBLRectifier battery',
 genBLRotor:'alternator genBLBearing',genBLBearing:'genBLFront',genBLFront:'timingCover',
 genBLStator:'genBLFront genBLRear',genBLRear:'genBLFront',genBLHeatShield:'genBLRear',
 genBLRectifier:'genBLRear',genBLRegulator:'genBLRear genBLRotor',
 startBLShims:'starterMotor startBLFront',startBLRear:'startBLYoke startBLFront',startBLBrushes:'startBLArmature starterMotor',
 startBLArmature:'startBLRear',startBLYoke:'startBLFront',startBLPlanets:'startBLShaft',startBLInternal:'startBLFront',
 startBLFront:'gearbox',startBLLever:'starterMotor startBLPinion',startBLPinion:'startBLShaft',startBLShaft:'startBLFront',
 startBLBracket:'starterMotor',startBLFeed:'startBLBracket starterMotor battery',
 pcmBLBolts:'pcmBLGuard1',pcmBLGuard1:'pcmBLGuard2',pcmBLGuard2:'pcmBLMount',pcmBLMount:'battery pcm',pcmBLLoom:'battery',
 wire_sys2:'starter starterMotor fusebox',wire_alternator_1AW:'pcm genBLRegulator',wire_alternator_1AX:'pcm genBLRegulator'
}
for(const id of named)assert(joins[id],id+' lacks a contact test')
for(const [id,mates] of Object.entries(joins)){
 const wanted=mates.split(' ')
 for(const other of wanted)assert(touches(id,other),id+' missing contact with '+other)
 // A cable must not pierce another solid to reach its target. All fitted
 // alternatives are tested, even if a given camera hides the airbox.
 if(['genBLOutput','startBLFeed','wire_sys2','wire_alternator_1AW','wire_alternator_1AX'].includes(id)){
  const actual=Object.keys(groups).filter(k=>k!==id&&parts[k].file!=='electro'&&touches(id,k))
  assert.deepEqual(actual.sort(),wanted.sort(),id+' unexpected solid contact')
 }
}
const external={
 genBLFront:['timingCover'],genBLRotor:['alternator'],genBLOutput:['battery'],
 startBLFront:['starterMotor','gearbox'],startBLShims:['starterMotor'],startBLBrushes:['starterMotor'],
 startBLLever:['starterMotor'],startBLBracket:['starterMotor'],startBLFeed:['battery','starterMotor'],
 pcmBLMount:['battery','pcm'],pcmBLGuard1:['pcm'],pcmBLGuard2:['pcm'],pcmBLLoom:['battery']
}
for(const id of named){
 const actual=Object.keys(groups).filter(k=>!named.has(k)&&parts[k].file!=='electro'&&touches(id,k))
 assert.deepEqual(actual.sort(),(external[id]||[]).sort(),id+' external contacts')
}
assert(!touches('genBLRotor','genBLStator'))
assert(!touches('alternator','genBLFront'),'pulley crosses stationary front housing')
assert(!touches('alternator','timingCover'),'pulley crosses timing cover')
assert(!touches('startBLArmature','startBLYoke'))
assert(!touches('startBLPinion','flywheel'))
assert(!touches('startBLPlanets','startBLArmature'),'sun and planet teeth intersect')
assert(!touches('startBLPlanets','startBLInternal'),'ring and planet teeth intersect')
assert(!touches('startBLShaft','startBLInternal'),'planet pins pierce the ring end plate')
// Three coaxial carrier pins, spaced at 120 degrees, must occupy all
// three gear bores. Detect the separate pin ends by x
// position and radial distance from the armature axis.
// Use the common bearing axis for a conservative rotary clearance check.
// A vertex suffices for the outer radius. A chord across an inner bore
// can come closer to the shaft than either end, so test projected faces.
const spindle=bounds.genBLBearing.getCenter(new T.Vector3())
const rotorAxis=bounds.genBLRotor.getCenter(new T.Vector3())
const statorAxis=bounds.genBLStator.getCenter(new T.Vector3())
for(const centre of [rotorAxis,statorAxis])
 assert(Math.hypot(centre.y-spindle.y,centre.z-spindle.z)<.001,'generator axes misaligned in the mesh')
const triangle=new T.Triangle(),closest=new T.Vector3(),origin=new T.Vector3()
let bore=Infinity,outer=0
for(const g of groups.genBLRotor){
 const p=g.attributes.position
 for(let i=0;i<p.count;i++)
  outer=Math.max(outer,Math.hypot(p.getY(i)-spindle.y,p.getZ(i)-spindle.z))
}
for(const g of groups.genBLStator){
 const p=g.attributes.position
 const project=(pt,i)=>pt.set(0,p.getY(i)-spindle.y,p.getZ(i)-spindle.z)
 for(let i=0;i<g.index.count;i+=3){
  project(triangle.a,g.index.getX(i))
  project(triangle.b,g.index.getX(i+1))
  project(triangle.c,g.index.getX(i+2))
  // Axial wall faces can project to line segments. Test every segment
  // explicitly, including the degenerate point case.
  for(const [a,b] of [[triangle.a,triangle.b],[triangle.b,triangle.c],[triangle.c,triangle.a]]){
   if(a.equals(b))closest.copy(a)
   else new T.Line3(a,b).closestPointToPoint(origin,true,closest)
   bore=Math.min(bore,closest.length())
  }
  if(triangle.getArea()>1e-12)assert(!triangle.containsPoint(origin),'stator crosses shaft')
 }
}
assert(bounds.genBLRotor.min.x<bounds.genBLStator.min.x&&bounds.genBLRotor.max.x>bounds.genBLStator.max.x)
assert(Number.isFinite(bore)&&outer>0&&bore>outer,'rotor intersects the stator envelope')
console.log('BL generator · radial separation lower bound in the model (mm)',((bore-outer)*100).toFixed(3))

// Independent column reading of 0140-7i, p. 132. Each column lists
// the four wires from top to bottom. Lower-case marks a colour with a
// NOT USED leader, and a dash marks a starred cavity.
const pcmColumns=[
 ['R/GY/B/B','G/B/-/B','R/W/LG/B','sb/Y/-/P','-/-/G/GY','G/-/W/-','lg/-/R/-','SB/-/V/-','O/-/L/G','LG/-/SB/-','GY/-/V/-','Y/br/-/P','O/-/-/-','-/-/-/BR','-/R/-/W'],
 ['G/G/SB/LG','V/R/BR/V','W/O/R/LG','G/SB/GY/L','BR/l/Y/V','LG/P/W/P','R/GY/-/SB','G/W/-/BR','B/R/LG/GY','W/O/W/B','L/G/Y/-','R/P/SB/O','Y/-/GY/-','P/BR/Y/B','V/L/Y/SB']
]
const {pcmFace,pcmVariant,mapColor,strands,grounds}=bundle.exports
const byPin=new Map(),layout=new Set()
for(const [id,c] of Object.entries(circuits))if(c.pins){
 for(const [i,pin] of c.pins.entries()){
  const link=c.links[i]
  assert.equal(link,'wire_'+id+'_'+pin)
  assert(touches(link,'pcm'),link+' misses PCM')
  if(!byPin.has(pin))byPin.set(pin,[])
  byPin.get(pin).push(link)
 }
}
assert.equal(Object.keys(pcmFace).length,120)
assert.equal(byPin.size,92)
assert.equal([...byPin.values()].flat().length,100)
assert.deepEqual(Object.fromEntries([...byPin].filter(([,v])=>v.length>1).map(([k,v])=>[k,v.length])),
 { '1AR':3,'2X':5,'2BG':2,'2BH':2 })
for(const [pin,[bank,row,column]] of Object.entries(pcmFace)){
 const alpha=pin.slice(1).split('').reduce((n,a)=>n*26+a.charCodeAt(0)-64,0)-1
 assert.deepEqual([bank,row,column],[Number(pin[0])-1,alpha%4,14-Math.floor(alpha/4)],pin+' harness-side orientation')
 layout.add([bank,row,column].join('/'))
 const cell=pcmColumns[bank][column].split('/')[row]
 const code=cell==='-'?undefined:cell.toUpperCase()
 assert.equal(mapColor[pin],code,pin+' diagram colour')
 assert.equal(pcmVariant(pin),pin==='2AE'||cell!==cell.toUpperCase(),pin+' checking variant')
 assert.equal(byPin.has(pin),!!code||pin==='2AE',pin+' diagram and model population')
 for(const wire of byPin.get(pin)||[]){
  if(code)assert.deepEqual(parts[wire].colors,['em'+code],wire+' jacket')
  const start=strands[wire][0]
  const expected=[3.235-.03*row,7.558,(bank?-.53:-1.828)+.053*column]
  assert(start.every((v,i)=>Math.abs(v-expected[i])<1e-6),pin+' anchor outside selected PCM cavity')
  // A touch at a neighbouring cavity must not count as the required seat.
  const near=new T.Sphere(new T.Vector3(...start),.029)
  assert(groups[wire].some(g=>groups.pcm.some(h=>g.boundingBox.intersectsBox(h.boundingBox)&&
   tree(g).bvhcast(tree(h),identity,{intersectsTriangles:(a,b)=>{
    const witness=new T.Box3()
    return crossing(a,b,witness)&&near.intersectsBox(witness)
   }}))),wire+' lacks local contact at its own PCM termination')
 }
}
assert.equal(layout.size,120)
const loomGroup=Object.keys(groups).filter(id=>parts[id].file==='electro')
for(const clip of ['pcmBLGuard1','pcmBLGuard2','pcmBLMount','pcmBLLoom','pcmBLBolts'])
 assert.deepEqual(loomGroup.filter(id=>touches(id,clip)),[],clip+' wiring interference')
assert(touches('wire_neutralGround','neutralPlug'))
assert(!touches('wire_neutralGround','waterRail'))
assert(!touches('wire_neutralGround','airPipe'))
const g9=grounds.find(g=>g.code==='G09')
assert(touches(g9.id,'dash')&&touches(g9.id,g9.bundle),'dash ground must meet the instrument panel harness')
for(const id of ['clutchMaster','brake','bcm','wire_brake_1AB'])assert(!touches(g9.id,id),'G09 crossed '+id)
console.log('BL 0140-701A/B · 120 positions, 87 in use, 5 variants, 28 vacant. 100 local branch seats, guards and side bracket checked.')

// BL EWD 5866-1A-11H, printed pp. 7 and 122, 0140-7d. Read 0140-712
// from the harness side with the latch up, independent of the route table.
const tpPins=['2A','2B','2AJ','2AL','2AO','2AK']
const tpColors=['V','L','SB','P','BR','LG','B']
const tpLines=[...tpPins,'2X'].map(pin=>'wire_throttle_'+pin)
assert.deepEqual(new Set(circuits.throttle.links),new Set(tpLines))
for(const [i,id] of tpLines.entries()){
 const pts=bundle.exports.strands[id],end=pts.at(-1)
 const isScreen=i===6
 assert.deepEqual(parts[id].colors,['em'+tpColors[i]],id+' colour at PCM')
 const expected=isScreen?['pcm','wire_throttle_2AK']:['pcm','throttle']
 const actual=Object.keys(groups).filter(k=>k!==id&&(parts[k].file!=='electro'||tpLines.includes(k))&&touches(id,k))
 if(i===5)expected.push('wire_throttle_2X')
 assert.deepEqual(actual.sort(),expected.sort(),id+' unintended collision or missing contact')
 if(!isScreen){
  const p=new T.Vector3(1.471+.05*i,3.777,4.366)
  assert(p.distanceTo(new T.Vector3(...end))<.001,id+' out of order at the receptacle')
 }
 for(const [index,host] of ['pcm',isScreen?'wire_throttle_2AK':'throttle'].entries()){
  const at=new T.Vector3(...(index?end:pts[0])),patch=new T.Box3()
  for(const f of groups[id])for(const g of groups[host])if(f.boundingBox.intersectsBox(g.boundingBox)){
   tree(f).bvhcast(tree(g),identity,{intersectsTriangles:(a,b)=>{crossing(a,b,patch);return false}})
  }
  assert(!patch.isEmpty()&&new T.Sphere(at,index?.063:.097).containsPoint(patch.min)
   &&new T.Sphere(at,index?.063:.097).containsPoint(patch.max),id+' contact outside terminal region '+host)
 }
}
console.log('BL 0140-712 · six contacts in harness-side order, 2X screen drain and solid clearance checked')

const axis=bounds.startBLArmature.getCenter(new T.Vector3())
const stations=new Set()
for(const g of groups.startBLShaft){
 const p=g.attributes.position
 for(let i=0;i<p.count;i++){
  if(p.getX(i)<2.24)continue
  const a=Math.atan2(p.getZ(i)-axis.z,p.getY(i)-axis.y)
  stations.add(Math.round(3*a/(2*Math.PI)))
 }
}
assert.deepEqual([...stations].sort(),[-1,0,1])
assert(bounds.genBLStator.max.z<bounds.crankPulley.min.z,'generator should face the exhaust side')
assert(bounds.startBLPinion.max.x<bounds.startBLArmature.min.x,'pinion points away from flywheel')
for(const pin of ['1AW','1AX'])assert.deepEqual(parts['wire_alternator_'+pin].ends,['pcm','genBLRegulator'])
assert.equal(circuits.alternator.legs[0].path.at(-1).node,'genBLRegulator')
assert.deepEqual(parts.wire_sys2.ends,['starter','starterMotor'])
assert.deepEqual(parts.wire_alternator_1AW.colors,['emR'])
assert.deepEqual(parts.wire_alternator_1AX.colors,['emW'])
for(const id of ['wire_sys2','genBLOutput','startBLFeed'])assert.deepEqual(parts[id].colors,['emW'])
for(const [id,p] of Object.entries(parts))if(p.file==='electro'&&p.ends?.includes('pcm')&&!p.vehicle)
 assert(touches(id,'pcm'),id+' must touch PCM with its covers hidden')
console.log('BL electrical geometry: '+checked.size+' drawing positions, '+named.size+' separate parts, two B leads, S lead and regulator pair checked.')
