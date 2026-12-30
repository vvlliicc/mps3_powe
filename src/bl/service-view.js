// Each left column contains drawing selections. The right column adds
// mating parts, with enclosing covers left off where they hide the detail.
// The initial car render runs before the router reads the URL. Only clear
// an inspection fragment when actually leaving an active inspection.
export function leftInspection(previous,next,hash){
 const isDetail=key=>key==='assembly'||key==='record'
 return isDetail(previous)&&!isDetail(next)&&/^#(part|assembly)-/.test(hash)
}
const cuts=new Map()
function section(keys,context='',look=[.49,.35,1]){
 const selected=keys.split(' '),ids=[...new Set([...selected,...context.split(' ').filter(Boolean)])]
 for(const key of selected){
  if(cuts.has(key))throw Error('Duplicate service view for '+key)
  cuts.set(key,{ids,look})
 }
}
section('pumpPressureFilter pumpSender pumpStrainer pumpRegulator','fuelpump pumpSeal pumpRing',[-.19,.39,1])
section('parkCable parkNuts','parkLever parkPlug parkBolt parkAdjust caliperRL caliperRR brakeRL brakeRR',[.37,1,.72])
section('parkLever parkPlug parkAdjust parkBolt','',[-.86,.46,.7])
section('servoVac','bmc inlet',[1,1,.45])
section('servoPin servoNuts servoGasket brakeFluid','bmc brake',[-.87,.49,-.68])
section('dscBracket dscBolt dscPressure','abs',[.74,.87,-1])
section('interlockPlug','interlock clutch clutchPlug clutchPedal')
section('cableBoot cableClip','shiftCable selectCable',[1,.8,.29])
section('rackScreen','rack')
section('ehpasStay','ps',[-.46,.51,-1])
section('cabinDoor cabinScrew','filterCabin',[.45,.21,-1])
section('ductRivets','rearHeat')
section('ckp','crankPulley',[-1,.24,-.33])
section('sealBolts','rearSeal',[1,.27,.28])
section('dipSeal','dip')
section('ocvBolt','ocv')
section('pumpOSeal','coolPump pumpPulley',[-.75,.48,.64])
section('thermoSeal','thermo')
section('injSeat1 injSeat2 injSeat3 injSeat4','inj1 inj2 inj3 inj4 fuelrail',[.34,.68,1])
section('pcvRing pcvSeparator','pcv')
section('purgeStay','purge')
section('canisterMount','canisterBL')
section('cradleOption','subF',[.46,-1,.42])
section('jointBearing jointDustL jointDustR jointCarrier jointClip','jointShaft',[.68,.55,1])
for(const [side,s] of [['FL',1],['FR',-1]]){
 section('damper'+side,'strut'+side+' link'+side,[s,.28,.55])
 section('shaftLock'+side,'hub'+side+' brake'+side,[s,.35,.42])
}
section('alternator','genBLFront genBLRotor genBLBearing genBLHeatShield genBLStator genBLRear genBLRectifier genBLRegulator',[-.73,.41,-1])
section('starterMotor','startBLArmature startBLBrushes startBLShims startBLInternal startBLLever startBLPinion startBLPlanets startBLShaft startBLYoke startBLFront startBLRear')
// ESI am3uuw00006094. Inspect the separated halves from their open faces.
// The complete assembled generator remains available on the pulley selection.
section('genBLRotor','alternator genBLBearing genBLFront',[.93,.38,-1])
section('genBLStator','genBLHeatShield genBLRectifier genBLRegulator genBLRear',[-.93,.38,-1])
section('genBLBearing','alternator genBLFront genBLRotor',[.95,.45,-.65])
section('genBLRectifier genBLRegulator','genBLRear',[-1,.33,-.67])
section('genBLFront genBLRear genBLHeatShield genBLDuct genBLBracket','alternator genBLRotor genBLRegulator genBLStator',[.64,.54,-1])
section('genBLOutput','battery genBLRectifier genBLRegulator genBLBracket')
section('startBLArmature startBLBrushes startBLShims startBLInternal startBLLever startBLPinion startBLPlanets startBLShaft','starterMotor')
section('startBLYoke startBLFront startBLRear startBLBracket','starterMotor startBLPinion startBLShaft')
section('startBLFeed','starterMotor startBLBracket battery')
section('pcmBLGuard1 pcmBLGuard2 pcmBLBolts pcmBLMount pcmBLLoom','pcm')
section('airdamScrewF bumperAirGuide bumperClipB bumperGuard bumperSealPlate frontMeshClipG guardScrewA guideScrewC rearMeshScrewE sealPlateScrewD','bumperF smile',[.32,.39,-1])
section('rearCornerBracket rearCornerClipA reflectorScrewB','bumperR reflectorL reflectorR',[.39,.51,1])
section('frontHinge frontCheck frontDoorCarrier frontDoorPad windowAccent','frontDoorL frontDoorR',[.33,.71,1])
section('rearHinge rearCheck rearDoorCarrier','rearDoorL rearDoorR',[.33,.71,1])
section('hatchHinge hatchStay','hatch',[.47,.43,1])
section('numberPlateLights','bumperR diffuser',[.2,-.45,-1])
section('rearLevelLink','subR armRR',[.33,-.63,-1])
section('hidBallast','lightL lightR',[.36,-.52,1])
section('autoLightSensor','windshield')
section('levelWheel adaptiveOff dscOff adaptiveModule hazardButton gloveLamp','dash',[.31,.39,-1])
section('lightStalk columnSwitch anglePickup keyLamp','column ignition',[-.47,.47,-1])
section('vanityLights consoleAccent roofDome','lamp bl65 bl67',[.42,-1,.51])
section('cargoLight','bl54')
export function washerBranch(id,branch){
 return id==='washer'&&['tank','front','rear'].includes(branch)?branch:''
}
export function assemblyFor(id,parts,branch){
 if(['ps','psPressure','psReturn'].includes(id)){
  const ids=['ps','psPressure','psReturn','rack','ehpasStay','wire_sys5','fusebox']
  return {ids,trace:ids,fit:id==='ps'?['ps']:['ps',id],look:[-.83,.17,.96],margin:.68}
 }
 if(id.startsWith('wash')&&parts[id]&&!parts[id].vehicle){
  const motor=['washer','washStay','washSeal','washPump','washPlug']
  const front=['washFA','washFB','washFV','washFC','washFD','washJetR','washJetL']
  const rear=['washRA','washRB','washRC','washRV','washRD','washJetRear']
  const power=['wire_sys11','wire_sysWashB','bcm']
  const all=id==='washer',side=washerBranch(id,branch)
  if(side==='tank'){
   const ids=[...motor,'ps','washFA','washRA',...power]
   return {ids,trace:motor,fit:motor,look:[-1,.24,.56],margin:.76}
  }
  const target=side==='rear'?rear:side==='front'?front:all?[...front,...rear]:rear.includes(id)?rear:front.includes(id)?front:[]
  const ids=[...motor,...target,...(target.length?[]:['washFA','washRA']),...power]
  return {ids,trace:ids,fit:all?[...target,'washer']:motor.includes(id)?['washPump','washPlug','washSeal']:[id],look:all?(side==='front'?[-.41,1,.85]:[-.8,.77,.52]):[-1,.24,-.61],margin:all?.79:.68}
 }
 if(id==='tailL'||id==='tailR'){
  const left=id==='tailL',side=id.at(-1)
  const leads=[left?'wire_sys29':'wire_sys21',...['Reverse','ReGround','Stop','Tail','TurnGround','StopGround'].map(k=>'wire_sys'+k+side)]
  if(!leads.every(lead=>parts[lead]?.ends?.includes(id)))throw Error('Missing rear lamp feed '+id)
  const ids=[id,...leads,'gndG13','gndG16','wire_sysHatchBond',...(left?[]:['gndG14','gndG15','wire_sysRearBond'])]
  return {ids,trace:ids,fit:[id],look:[left?.52:-.52,.073,-1],margin:.74}
 }
 if(id==='lightL'||id==='lightR'){
  const left=id==='lightL',lead=left?'wire_sys27':'wire_sys19'
  if(!parts[lead]?.ends?.includes(id))throw Error('Missing BL headlamp feed '+id)
  const ids=[id,lead,'fusebox']
  return {ids,trace:ids,fit:[id],look:[left?-.8:.8,.36,-1],margin:.74}
 }
 if(id==='pcm'){
  // Upper guards come off for a view of both connectors and the loom loop.
  const wires=Object.keys(parts).filter(k=>!parts[k].vehicle&&k.startsWith('wire_')&&parts[k].ends?.includes('pcm'))
  const ids=['pcm','pcmBLMount','pcmBLLoom',...wires]
  return {ids,trace:ids,fit:['pcm'],look:[-.91,1.17,.205],margin:.659}
 }
 if(id==='throttle'){
  const leads=parts.throttle.pins.map(pin=>'wire_throttle_'+pin)
  const trace=['throttle','tpSensor','tbWaterA','tbWaterB','pcm',...leads]
  const ids=[...trace,'waterRail','waterNeck']
  if(ids.some(k=>!parts[k]||parts[k].vehicle))throw Error('Incomplete BL throttle view')
  return {ids,trace,fit:['throttle'],look:[.39,-.39,1],margin:.61}
 }
 const group=cuts.get(id)
 if(!group)return null
 const ids=group.ids.filter(k=>k===id||!parts[k]?.alternative)
 for(const k of ids)if(!parts[k]||parts[k].vehicle)throw Error('Invalid BL assembly member '+k+' for '+id)
 return {ids,look:group.look,margin:ids.includes('pumpSender')?.64:.744}
}
