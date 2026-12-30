// Test the same indexed geometry that gets exported. A link to an ESI
// legend never substitutes for a seat, a clearance or a vehicle option.
const assert=require('node:assert/strict')
const targets=require('../src/bl/esi-targets.json')
module.exports=function inspect({T,box,parts,callouts,groups,originals,bounds,hits,touches,distance,stock}){
 const keys=Object.keys(targets)
 assert.equal(keys.length,124)
 assert.deepEqual(Object.keys(callouts).sort(),keys.sort())
 const added=new Set(),assemblies=[]
 for(const ref of keys){
  const {ids,group,article,digest}=callouts[ref]
  const [fig,n]=ref.split(':')
  assert.equal(article,targets[ref][0],ref)
  assert.equal(digest,targets[ref][2],ref)
  assert(ids.length&&new Set(ids).size===ids.length,ref)
  if(group)assemblies.push(ref)
  for(const id of ids){
   const p=parts[id]
   assert(!p.vehicle&&groups[id].length&&groups[id].some(g=>g.index.count>=3),ref+' mesh '+id)
   assert(p.esi.some(r=>r.fig===fig&&r.n===Number(n)&&r.group===group&&r.url.endsWith('/'+article+'.html')),ref+' link '+id)
   if(p.serviceDetail)added.add(id)
   else assert(group&&id==='alternator',ref+' unexpected reuse '+id)
  }
 }
 assert.deepEqual(assemblies,['am3uuw00006094:1','am3uuw00006094:2'])
 assert.equal(added.size,119)
 assert.deepEqual([...added].sort(),Object.keys(parts).filter(k=>parts[k].serviceDetail).sort())
 const options=[...added].filter(id=>parts[id].alternative).sort()
 assert.deepEqual(options,['cradleOption','keyLamp','levelWheel','pcmBLBolts'])
 for(const id of options)assert(parts[id].spare,id+' present on stock car')
 // Run the four optional drawing groups separately against the assembled
 // stock geometry. Keep the stock pair totals independent of equipment.
 const optionTests={},mates={cradleOption:'subF',keyLamp:'ignition',levelWheel:'dash',pcmBLBolts:'pcmBLGuard1'}
 const adjacent={cradleOption:['armFR','psReturn','psPressure'],keyLamp:['wire_ignition_1AY','columnSwitch'],
  levelWheel:['adaptiveOff'],pcmBLBolts:['wire_mainRelay_1BE','wire_o2_2I']}
 for(const id of options){
  assert(!stock.includes(id))
  const contacts=stock.filter(j=>bounds[id].intersectsBox(bounds[j])&&groups[id].some(g=>groups[j].some(h=>touches(g,h))))
  assert.deepEqual(contacts,[mates[id]],id+' wrong seat or extra stock contact')
  const gaps={}
  for(const other of adjacent[id]){
   const mm=distance(groups[id],groups[other])
   assert(mm>0,id+' touches '+other)
   gaps[other]=mm
  }
  optionTests[id]={host:mates[id],pairs:stock.length,gaps}
 }
 // All three set bolts in 12318 #7 must reach cover No. 1 independently.
 const shafts=originals.pcmBLBolts.filter(g=>g.type==='CylinderGeometry'&&g.parameters.radiusTop===.033)
 assert.equal(shafts.length,3)
 for(const g of shafts)assert(groups.pcmBLGuard1.some(h=>touches(g,h)),'unseated PCM guard bolt')

 const seats={
  sealBolts:'rearSeal',dipSeal:'dip block',pumpOSeal:'coolPump block',ocvBolt:'ocv head cover',thermoSeal:'thermo block',
  pumpPressureFilter:'fuelpump pumpRing pumpSender pumpStrainer pumpRegulator',pumpStrainer:'fuelpump',
  pcvRing:'pcv pcvSeparator',pcvSeparator:'block pcv',canisterMount:'canisterBL',purgeStay:'purge',
  jointBearing:'jointShaft jointCarrier',jointDustL:'jointShaft jointCarrier',jointDustR:'jointShaft jointCarrier',
  jointCarrier:'block',jointClip:'jointShaft shaftFR',servoGasket:'bmc servoNuts',servoPin:'brake bmc',brakeFluid:'bmc',
  parkLever:'parkPlug parkAdjust parkBolt',parkNuts:'parkCable',parkCable:'parkAdjust caliperRL caliperRR',
  dscBracket:'abs dscBolt strutTower',dscBolt:'abs',dscOff:'dash',interlockPlug:'interlock',
  cableBoot:'shiftCable selectCable',cableClip:'shiftCable selectCable',rackScreen:'rack',ehpasStay:'ps bl6',
  cabinDoor:'filterCabin cabinScrew',cabinScrew:'filterCabin',ductRivets:'rearHeat',ckp:'timingCover'
 }
 for(let i=1;i<=4;i++)seats['injSeat'+i]='head inj'+i
 for(const side of ['FL','FR']){
  seats['damper'+side]='link'+side+' strut'+side
  seats['shaftLock'+side]='hub'+side+' shaft'+side
 }
 let seatCount=0
 for(const [id,hosts] of Object.entries(seats))for(const host of hosts.split(' ')){
  assert(hits[id].includes(host),id+' disconnected from '+host)
  seatCount++
 }
 assert(bounds.abs.containsBox(bounds.dscPressure),'DSC pressure pickup outside hydraulic unit')
 assert(bounds.jointDustL.min.x>bounds.jointDustR.max.x,'joint bearing shields reversed')
 const bolts=(id,r)=>originals[id].filter(g=>g.type==='CylinderGeometry'&&Math.abs(g.parameters.radiusTop-r)<1e-6)
 assert.equal(bolts('parkBolt',.044).length,3)
 assert.equal(bolts('cabinScrew',.031).length,2)
 assert.equal(bolts('servoNuts',.037).length,4)
 const cables=originals.parkCable.filter(g=>g.type==='TubeGeometry')
 assert.equal(cables.length,3)
 for(const g of cables)assert(touches(g,originals.parkCable[1]),'handbrake branch detached at equalizer')
 for(const k of ['servoVac','parkCable','servoPin','pumpPressureFilter','injSeat1','injSeat2','injSeat3','injSeat4']){
  assert.deepEqual(hits[k].filter(id=>id.startsWith('wire_')),[],k+' wire crossing')
 }
 for(const id of ['wire_ckp_2W','wire_ckp_2X']){
  const solids=hits[id].filter(k=>parts[k].file!=='electro')
  assert.deepEqual(solids.filter(k=>!['pcm','pcmBLGuard1','ckp'].includes(k)),[],id+' outside the connector path')
 }
 assert.deepEqual(hits.ckp.filter(k=>parts[k].file!=='electro'),['timingCover'])
 // Measure the pulse wheel from the original faces. Discover the index
 // by the largest pitch and count from it, independently of insertion order.
 const wheel=originals.crankPulley
 const teeth=wheel.filter(g=>g.type==='BoxGeometry')
 const rim=wheel.filter(g=>g.type==='CylinderGeometry').sort((a,b)=>b.parameters.radiusTop-a.parameters.radiusTop)[0]
 const center=g=>box(g).getCenter(new T.Vector3()),origin=center(rim)
 const angle=g=>{const q=center(g).sub(origin);return Math.atan2(-q.z,q.y)}
 const ordered=teeth.slice().sort((a,b)=>angle(a)-angle(b))
 assert.equal(ordered.length,58,'model pulse train')
 const slope=ordered.map((g,i)=>angle(g)-angle(ordered.at(i-1))+(i===0?2*Math.PI:0))
 const first=slope.indexOf(Math.max(...slope))
 assert.equal(slope.filter(pitch=>pitch>.16).length,1,'ambiguous CKP index')
 const tip=originals.ckp[0],ref=angle(ordered[(first+19)%ordered.length])
 assert(Math.abs(angle(tip)-ref)<1e-5,'sensor off the twentieth tooth')
 const toothGaps=ordered.map(tooth=>{
  const g=tooth.clone().translate(0,-origin.y,-origin.z).rotateX(angle(tooth)-ref).translate(0,origin.y,origin.z)
  const d=distance([tip],[g])
  assert(d>=.5&&d<=1.5,'ESI 0140e5800500 pulse tooth gap '+d)
  return d
 })
 const gap=distance(groups.ckp,groups.crankPulley)
 assert(gap>=.5&&gap<=1.5,'crank sensor gap outside inspection range')
 return {positions:keys.length,figures:new Set(keys.map(k=>k.split(':')[0])).size,groups:added.size,assemblies,options,optionTests,seats,seatCount,equalizerLegs:cables.length,ckpGapMM:gap,ckpToothCount:toothGaps.length,ckpToothRangeMM:[Math.min(...toothGaps),Math.max(...toothGaps)]}
}
