// node qa/bl-check.cjs --json > /tmp/bl-review.json
// node qa/bl-contacts.cjs /tmp/bl-review.json [--check]
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const source=process.argv[2]
assert(source&&!source.startsWith('--'),'Supply the JSON from qa/bl-check.cjs --json')
const x=JSON.parse(fs.readFileSync(source,'utf8')),inventory=x.inventory
const ids=Object.keys(inventory).filter(id=>inventory[id].stock).sort()
assert.equal(x.groups,Object.keys(inventory).length)
assert.equal(x.pairs,ids.length*(ids.length-1)/2)
const names={
 'Fuel and EVAP':'injSeat1 injSeat2 injSeat3 injSeat4 pumpPressureFilter pumpRegulator pumpStrainer pumpSender purgeStay canisterMount evapHose2 evapHose3 checkV fuelLine tankFeedSnap tankVapourSnap tankStraps neckProtector neckDust fillerShield pumpSeal pumpRing vapourLine fuelTank fuelpump fuelrail hpfp rail fuelQuick fuelR fuelCouple refuel ventFuel joinFuel filler fillerCap rollValve evapSnap canisterBL evapFilter tank purge inj1 inj2 inj3 inj4',
 'Air and boost':'turbo tmic shroud boostPipe coldPipe airPipe maf filter airbox boxLid mafHose bpv bpvHose actuator fresh1 fresh2 fresh3 element breather tmicStay chamber vacHose vAct vacSwirl pcv wgHose wgReturn tpSensor throttle inlet map wastegate swirl swirlSwitch egr turboStay',
 'Oil and cooling':'sealBolts ocvBolt pumpOSeal thermoSeal dipSeal pcvSeparator pcvRing dip oilCap coolant coolCap radiator hoses fan oilReturn oilFeed waterFeed waterBack waterBolt coolPump thermo oilHX oilP oilF oilS oilPump waterNeck waterRail hoseLower tbWaterA tbWaterB bottleVent bottleReturn bottleLower oilThermo oilPipe heaterA heaterB oilSealHX radMount',
 'Exhaust':'manifold heatshield downpipe exhaust muffler preCat mainCat gasketA gasketB catShield catStay outerShield manLower manSeal manUpper af o2 shield1 shield2 shield3 shield4 shield5 shield6',
 'HVAC':'ductRivets cabinDoor cabinScrew acComp condenser heaterCore evaporator txv drier acLines acLow acLiquid blower modeDoor rearHeat filterCabin',
 'Transmission':'jointClip jointBearing jointCarrier jointDustR jointDustL interlockPlug cableBoot cableClip shaftLockFL shaftLockFR gearbox gearOil diffSealL diffSealR pressurePlate releaseBearing flywheel pilotBearing clutchFork clutchBoot clutchDisc clutch clutchPlug clutchPedal neutralPlug reversePlug shaftClipFL shiftCable selectCable gearBracket reverse gearBond1 gearBond2 clutchMaster slave clutchPipe clutchSupply interlock pedalNut neutral slaveBolt cableRubber gearboxBoltTop gearboxBoltBase jointShaft shaftFL shaftFR shifter',
 'Electrical devices':'alternator starterMotor battery batteryLid fusebox fuseCabin pcm starter pumpRelay ac app cruise pumpSpeed brake can cv mainRelay ignition ground ocv cmp knock ckp ect1 ect2 ectGround injectorRelay horn bcm lamp audio loomBracket batteryBracket',
 'Chassis':'ps psPressure psReturn masterPrimary masterSecondary bmc abs rack column wheelSteer subBracket mount1 mount3 mount4 mount4stay',
 'Structure':'upperTie underTie pan cargo firewall tieFront aprons strutTower bulk frontBeam rearBody panRails',
 'Exterior':'washer'
}
const classOf={}
for(const [system,text] of Object.entries(names))for(const id of text.split(' ')){
  assert(!classOf[id],id)
  classOf[id]=system
}
function classify(id){
  if(/^wash/.test(id))return 'Exterior'
  if(classOf[id])return classOf[id]
  if(/^(genBL|startBL|pcmBL)/.test(id))return 'Electrical devices'
  if(/^(park|servo|brakeFluid|ehpasStay|dsc)/.test(id))return 'Chassis'
  if(/^bl\d+$/.test(id))return 'Structure'
  const layer=inventory[id].layer
  const result={body:'Exterior',cabin:'Cabin',base:'Engine',chassis:'Chassis',electro:'Wiring'}[layer]
  assert(result,'No model layer for '+id)
  return result
}
const systems=Object.fromEntries(ids.map(k=>[k,classify(k)]))
const pair=(a,b)=>[a,b].sort().join('/')
const expected=new Set()
for(const [a,others] of Object.entries(x.washerJoints))for(const b of others)expected.add(pair(a,b))
for(const [a,others] of Object.entries(x.staticChecks.serviceInterfaces))for(const b of others)
  expected.add(pair(a,b))
for(const [a,others] of Object.entries(x.staticChecks.solidInterfaces))for(const b of others)expected.add(pair(a,b))
for(const {line,ends} of x.links)for(const end of ends)expected.add(pair(line,end))
for(const [a,b] of x.staticChecks.fittings)expected.add(pair(a,b))
for(const [a,others] of Object.entries(x.serviceReview.seats))for(const b of others.split(' '))expected.add(pair(a,b))
const interfaces={
 exhaust:'muffler',spare:'cargo',waterFeed:'waterBolt',shiftCable:'cableRubber',selectCable:'cableRubber',
 fuelLine:'hpfp fuelpump fuelCouple fuelQuick',joinFuel:'fuelTank filler',ventFuel:'filler fuelTank',
 boostPipe:'turbo tmic',coldPipe:'tmic throttle',airPipe:'turbo mafHose',mafHose:'maf',bpvHose:'bpv airPipe',
 breather:'cover airPipe',fresh1:'fresh2',fresh2:'fresh3',fresh3:'airbox',oilFeed:'block turbo',oilReturn:'block sump turbo',
 rack:'psPressure psReturn subF column tieEndFL tieEndFR',bl8:'bl15 batteryBracket',swayF:'subF linkFL linkFR',
 underTie:'pan',wgHose:'wastegate actuator',vacSwirl:'vAct swirl',vacHose:'inlet chamber swirl'
}
for(const [a,ends] of Object.entries(interfaces))for(const b of ends.split(' '))expected.add(pair(a,b))
const fuel=new Set(['fuelLine','ventFuel','joinFuel','filler','vapourLine','tankVapourSnap','evapHose2','evapHose3'])
const air=new Set('breather airPipe coldPipe boostPipe mafHose bpvHose fresh1 fresh2 fresh3 wgHose wgReturn vacSwirl vacHose'.split(' '))
const motion=/^(?:crankshaft|mainBearing\d+|rod\d+|bigEnd\d+|piston\d+|pin\d+|rings\d+|cam(?:in|ex)|valve(?:in|ex)\d+|tappet(?:in|ex)\d+)$/
function review(a,b){
  if(expected.has(pair(a,b)))return 'listed-interface'
  const wires=Number(systems[a]==='Wiring')+Number(systems[b]==='Wiring')
  if(wires===2)return 'loom-overlap'
  if(wires)return 'wiring-route'
  if(fuel.has(a)||fuel.has(b))return 'fuel-route'
  if(air.has(a)||air.has(b))return 'intake-route'
  if(motion.test(a)||motion.test(b))return 'moving-part'
  return 'other-contact'
}
const pairs=[],counts={},stats={}
for(const id of ids){
  const s=systems[id],hits=inventory[id].contacts
  const row=stats[s]??={groups:0,within:0,across:0,noContact:0}
  row.groups++
  if(!hits.length)row.noContact++
  assert.equal(hits.length,new Set(hits).size,id+' duplicate neighbour')
  for(const target of hits.slice().sort()){
    assert(target!==id&&systems[target]&&inventory[target].contacts.includes(id),id+' asymmetric contact '+target)
    if(systems[target]!==s)row.across++
    if(target<id)continue
    if(systems[target]===s)row.within++
    const flag=review(id,target)
    counts[flag]=(counts[flag]||0)+1
    pairs.push([id,target,s,systems[target],flag])
  }
}
assert.equal(pairs.length,x.contacts)
assert.equal(Object.values(stats).reduce((sum,s)=>sum+s.within+s.across/2,0),x.contacts)
const focus=Object.keys(x.staticChecks.solidInterfaces)
const csv=[['group_a','group_b','system_a','system_b','review_bucket'],...pairs].map(row=>row.map(v=>{
  assert(/^[a-zA-Z0-9 _-]+$/.test(v),v)
  return v
}).join(',')).join('\n')+'\n'
const open='<!-- BEGIN BL CONTACTS -->',close='<!-- END BL CONTACTS -->'
const num=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,',')
const generated=[
  open,'## Static contact inventory','',
  'The [contact list](bl-contacts.csv) records one row per touching pair. The stock pass includes '+ids.length+' of '+x.groups+' groups. Excluded IDs are '+x.stockExcluded.join(', ')+'. Bounds overlapped for '+num(x.candidates)+' of '+num(x.pairs)+' pairs. Triangle tests found '+num(x.contacts)+' contacts, including intentional joints and schematic wiring.','',
  '| System | Groups | Within system | Other systems | No surface contact |',
  '| --- | ---: | ---: | ---: | ---: |',
  ...Object.keys(stats).sort().map(s=>[s,...Object.values(stats[s])]).map(row=>'| '+row.join(' | ')+' |'),
  '',
  'Cross-system pairs appear once at each end of the table. Each CSV row has one review bucket. The buckets prioritize listed interfaces, wiring, fuel routes, intake routes and moving parts in that order. The remaining pairs need individual classification. Grouped details such as clips and attached wire sleeves share their host ID. A contact alone cannot establish interference or factory approval.','',
  '| Review bucket | Unique pairs |','| --- | ---: |',
  ...Object.keys(counts).sort().map(k=>'| `'+k+'` | '+num(counts[k])+' |'),
  '','### Selected static separations','',
  'These are mesh surface gaps in the displayed pose. No Mazda acceptance limits have been established for these pairs.','',
  '| Pair | Gap (mm) |','| --- | ---: |',
  ...Object.entries(x.staticChecks.surfaceGapsMM).map(([pair,mm])=>'| `'+pair+'` | '+mm.toFixed(2)+' |'),
  '','### Fuel and intake review','',
  'The following groups must touch exactly the listed solid groups. The test counts the schematic wiring overlay separately.','',
  ...Object.entries(x.staticChecks.solidInterfaces).map(([id,targets])=>'- `'+id+'` connects to '+targets.map(t=>'`'+t+'`').join(', ')+'.'),
  '',
  'The middle column excludes the explicitly listed interfaces and wiring overlay. A shared bracket or assembly may account for a hit. Check the mesh before rerouting any part.','',
  '| Group | Other solid groups touching this route | Wiring groups |','| --- | --- | ---: |',
  ...focus.map(id=>{
    const peers=inventory[id].contacts.slice().sort()
    const solid=peers.filter(k=>systems[k]!=='Wiring'&&!expected.has(pair(id,k)))
    return '| `'+id+'` | '+(solid.map(k=>'`'+k+'`').join(', ')||'None detected')+' | '+peers.filter(k=>systems[k]==='Wiring').length+' |'
  }),
  '',
  'Groups without a touching neighbour include '+(ids.filter(id=>!inventory[id].contacts.length).map(id=>'`'+id+'`').join(', ')||'no entries')+'. A running clearance may explain separation. Check bearing supports and enclosed parts individually.',
  '',close].join('\n')
const dir=__dirname,md=path.join(dir,'BL.md'),doc=fs.readFileSync(md,'utf8')
const begin=doc.indexOf(open),end=doc.indexOf(close)
assert(begin>=0&&end>begin,'Missing report markers')
const routes=require('./bl-routes.cjs')(x)
const updated=doc.slice(0,begin)+generated+doc.slice(end+close.length)
for(const [file,value] of [[path.join(dir,'bl-contacts.csv'),csv],[path.join(dir,'bl-routes.md'),routes],[md,updated]]){
  if(process.argv.includes('--check'))assert(fs.readFileSync(file,'utf8')===value,'Stale '+path.basename(file))
  else fs.writeFileSync(file,value)
}
console.log({pairs:x.pairs,contacts:x.contacts,counts})
