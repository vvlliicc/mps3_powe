import {coolingLinks,tintCoolant} from './cooling.js'
import {coolingParts,serviceParts} from './underhood.js'
const $=id=>document.getElementById(id)
const presets=[
 ['all','Cooling','Cooling circuit',[],[.34,1,.49]],
 ['throttle','Throttle','Throttle body heating',['tbWaterA','tbWaterB'],[.405,.186,1]],
 ['radiator','Radiator','Radiator and engine',['hoses','hoseLower'],[.29,1,-.736]],
 ['coolant','Reservoir','Coolant reservoir',['bottleVent','bottleReturn','bottleLower'],[-.208,1,.72]],
 ['turbo','Turbo','Pipes K04',['waterFeed','waterBack'],[.63,.43,-1]],
 ['oilHX','Heat exchanger','Oil cooler',['oilThermo','oilPipe'],[-.326,.06,1]],
 ['heaterCore','Heater','Heater core',['heaterA','heaterB'],[.78,.897,.336]],
 ['evaporator','Air conditioning','Air conditioning · 07-11',['acLines','acLow','acLiquid'],[-.988,.918,.421]],
 ['gearbox','6MT','A26M-R · 6MT',['selectCable','shiftCable','clutchPipe','clutchSupply'],[.903,.933,.561]]
]
const legend={
 heaterA:'Head outlet',heaterB:'Coolant pipe',acLines:'No. 1 · Compressor — condenser',acLow:'No. 2 · Evaporator — compressor',acLiquid:'No. 3 · Condenser — valve',selectCable:'No. 3 · Gear selection',shiftCable:'No. 4 · Gear shift',clutchPipe:'Clutch pipe',clutchSupply:'Reservoir to cylinder',
 tbWaterA:'Throttle to head outlet',tbWaterB:'Throttle to coolant pipe',hoses:'Upper · to head outlet',hoseLower:'Lower · to thermostat',
 bottleVent:'To radiator',bottleReturn:'To head outlet',bottleLower:'To lower pipe',waterFeed:'Supply · No. 31',waterBack:'Return · No. 27',oilThermo:'To thermostat',oilPipe:'To water pipe'
}
const context=['block','head','cover','inlet','clutchDisc','fan','manifold','oilF','oilP','hpfp','gearbox','thermo','turbo','coldPipe','shroud','tmic','fuelrail','coolPump','belt','upperTie','strutTower','frontBeam','aprons','starterMotor']
export function coolingUI({get,set,closePart,openPart}){
 let current,lit=true
 function dim(){
  tintCoolant(lit)
  $('normalHoses').innerText=lit?'Original colors':'Highlight lines'
  $('normalHoses').setAttribute('aria-pressed',String(lit))
  $('coolView').classList.toggle('normal',!lit)
 }
 function show(id='all',fresh=false){
  const [key,label,title,lines,look]=presets.find(q=>q[0]===id||q[3].includes(id))||presets[id==='thermo'||id==='waterNeck'?2:0]
  closePart(true);current=key;if(fresh)lit=true
  const full=key==='all'
  const visible=full?coolingParts:[...new Set([...lines,...coolingLinks.filter(l=>lines.includes(l.id)).flatMap(q=>q.points.map(a=>a.part))])]
  if(key==='coolant')visible.push('coolCap')
  if(key==='evaporator')visible.push('evaporator','drier')
  if(key==='gearbox')visible.push('gearBracket','gearBond1','gearBond2','neutral','reverse')
  const scene=[...new Set([...context,...coolingParts,...serviceParts,...visible,'shifter','acComp','condenser','bmc'])]
  const fit=full?coolingParts:[key,...lines]
  if(key==='evaporator')fit.push('condenser','acComp')
  if(key==='throttle')fit.push('waterNeck')
  if(key==='radiator')fit.push('thermo','waterNeck')
  dim()
  get().modeBL(scene,fit,look,key==='throttle'?.756:innerWidth<=560?.683:.70,visible,true)
  $('coolView').hidden=false
  $('coolName').textContent=title
  for(const b of $('coolTabs').children)b.setAttribute('aria-pressed',String(key===b.dataset.code))
  $('coolLines').replaceChildren(...lines.map((l,i)=>{
    const b=document.createElement('button')
    b.textContent=legend[l]; b.onclick=()=>openPart(l)
    return b
  }))
  $('coolNote').textContent=key==='evaporator'?'Refrigerant. Three lines in figure am3zzw00010980. Approximate routing.':key==='heaterCore'?'Coolant. Two connections at the firewall. Check connections and bends on the car.':key==='gearbox'?'Two cables and hydraulic clutch. Ground points No. 6, No. 8 are on the transmission.':full?'Select a branch or hose. Follow the colors to trace each line.':key==='throttle'?'Throttle heating. Verify which hose goes to which port on the car.':key==='radiator'?'Mazda 01-12 · No. 3 and No. 2. Bends are approximate.':key==='turbo'?'Mazda 01-13 · am3zzw00012023. Tube shapes are approximate.':'Routing and fittings are approximate.'
  $('reset').hidden=true
 }
 $('coolTabs').replaceChildren(...presets.map(([key,label])=>{
  const b=document.createElement('button');b.textContent=label;b.dataset.code=key;b.onclick=()=>show(key);return b
 }))
 $('normalHoses').onclick=()=>{lit=!lit;dim();get().refresh()}
 $('coolReset').onclick=()=>show(current)
 $('backToBay').onclick=()=>set('bay')
 return {start:id=>show(id,true),off(){tintCoolant(false);$('coolView').hidden=true}}
}
