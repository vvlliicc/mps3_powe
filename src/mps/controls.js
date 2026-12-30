import {bayLook} from './bay-frame.js'
import {brakeScene} from './brake-view.js'
import {gen1Pose} from './gen1-section.js'
import {vehicles,titles,source,sections,familyIds} from './vehicles.js'
const $=id=>document.getElementById(id)
const views={
 overview:['3/4',[.858,.211,1],.746],
 bay:['Engine bay',bayLook.bk,1.024],
 shroud:['Shroud off',bayLook.bk,1.024],
 boost:['Boost control',[.91,.459,-1],.738],
 oil:['Turbo oil',[-.13,.097,1],.638],
 fuel:['Fuel & EVAP',[.687,.861,.303],.82],
 washer:['Washers',[-.67,.67,1],.76],
 pump:['In-tank pump',[.443,.448,1],.689],
 cabin:['Cabin',[.997,.574,.426],.779],
 rearwire:['Rear wiring',[.589,.907,-.369],.81],
 wiring:['Bay wiring',[.06,1,.711],.774],
 hvac:['A/C & heater',[-.276,.827,1],.72],
 engine:['Gen 1',[.446,.784,1],.78],
 core:['Intercooler off',[.383,.931,.721],.663],
 internals:['Internals',[-.466,.336,1],.574],
 front:['Front',[.001,.071,1],.63],
 side:['Side',[1,.055,.001],.843],
 rear:['Rear',[.001,.061,-1],.686],
 sockets:['Lamp back · L',[-.42,.126,1],.76],
 socketsr:['Lamp back · R',[.42,.126,1],.76],
 lamps:['Rear lamps',[.52,.073,-1],.78],
 back:['Rear ¾',[.948,.225,-1],.769],
 under:['Underbody',[.001,-1,.016],.762],
 brakes:['Brakes'],
 cooling:['Cooling',[.59,.854,.868],.777],
 exhaust:['Exhaust',[.996,-.647,.389],.786],
 drive:['Drivetrain',[.57,.89,.39],.704],
 hydraulics:['Hydraulics',[.344,1,.956],.739],
 suspension:['Suspension',[.673,.439,1],.737]
}
const routeViews=new Set(['rearwire','wiring','hvac','hydraulics','oil','fuel','boost'])
const routeHeadings={rearwire:'Rear harness branches',wiring:'All bay branches',hvac:'All A/C and heater lines',hydraulics:'All hydraulic lines',
 oil:'Turbo oil circuit',boost:'All boost control hoses',fuel:'All fuel and EVAP lines'}
const routeNotes={
 rearwire:'Fuel pump, level senders and rear defroster · Estimated routing',
 wiring:'Display colours only · Pin assignments unverified',
 hvac:'Estimated line paths · Cabin internals omitted',
 hydraulics:'Brakes and steering · Estimated routing',
 boost:'Compressor, two actuator ports and control valve',
 oil:'Upper feed and lower return · Water connections shown for context',
 fuel:'Tank, EVAP and level senders · Estimated routing'
}
const ggOnly=new Set(['rearwire','wiring','fuel','pump','cabin'])
export const validFamilyView=(key,car)=>Object.hasOwn(views,key)&&(!ggOnly.has(key)||car==='gg')
const controlParts=['wgActuator','wgSource','actuatorLine','wgSolenoid','wgReturn','snail']
const oilParts=['turboFeed','turboReturn','snail']
const pumpParts=['pumpModule','pumpMotor','pumpCap','mainSender','pumpRegulator']
const routeView=(key,p)=>key==='rearwire'?p.rearBranch||['screenRelay','pumpRelay','bcm','pumpModule','subSender','glassRear'].includes(p.key):key==='wiring'?p.bayBranch||p.key==='coilLoom':
 key==='boost'?controlParts.includes(p.key):key==='oil'?oilParts.includes(p.key):
 key==='fuel'?['fuel','fuelRail'].includes(p.system):p.system===key
export function inspectionView(p){
 if(p.sectionOnly)return 'internals'
 if(['washer','washerFront','washerRear'].includes(p.key))return 'washer'
 if(p.vehicle==='gg'){
  if(p.system==='cabin')return 'cabin'
  if(pumpParts.includes(p.key))return 'pump'
  if(p.rearBranch)return 'rearwire'
  if(p.system==='fuel')return 'fuel'
  if(p.bayBranch)return 'wiring'
 }
 if(controlParts.includes(p.key))return 'boost'
 if(oilParts.includes(p.key))return 'oil'
 if(p.system==='hvac')return 'hvac'
 if(p.wheelCircuit||p.key?.startsWith('caliper'))return 'brakes'
 if(p.system==='hydraulics')return 'hydraulics'
 if(['bay','electrics'].includes(p.system))return 'bay'
 if(['engine','ignition','air','fuelRail'].includes(p.system))return 'engine'
 return 'overview'
}


export function familyControls({parts,set,get,openPart,brakes}){
 let car='',active='',frame=0,angleDeg=0
 const dialog=$('familyManual'),body=$('familyContent'),nav=$('familyViews'),query=$('familySearch')
 for(const [key,[label]] of Object.entries(views)){
  const b=document.createElement('button')
  b.type='button';b.textContent=label;b.dataset.angle=key
  b.onclick=()=>set(car,key)
  nav.append(b)
 }
 const jump=$('vehicleView')
 const viewGroups={
  'Body':['overview','front','side','rear','lamps','sockets','socketsr','back','under'],
  'Engine bay':['bay','shroud','engine','core','internals','boost','oil','cooling','exhaust','wiring','hvac','washer'],
  'Chassis':['drive','suspension','brakes','hydraulics','fuel','pump','rearwire','cabin']
 }
 function syncViews(){
  if(jump.dataset.car!==car){
   jump.replaceChildren()
   for(const [label,keys] of Object.entries(viewGroups)){
    const section=document.createElement('optgroup')
    section.label=label
    for(const key of keys)if(validFamilyView(key,car))section.append(new Option(views[key][0],key))
    jump.append(section)
   }
   jump.dataset.car=car
  }
  jump.value=active
 }
 jump.onchange=()=>set(car,jump.value)
 // A deep link can be applied while the previous model still hides this bar.
 // Repeat centering when the bar first has width and after device rotation.
 function edges(){
  nav.dataset.start=String(nav.scrollLeft<=1)
  nav.dataset.end=String(nav.scrollWidth-nav.clientWidth-nav.scrollLeft<=1)
 }
 function centerView(){
  const current=nav.querySelector('[aria-pressed=true]')
  if(!current||!nav.clientWidth)return
  nav.scrollLeft=current.offsetLeft+(current.offsetWidth-nav.clientWidth)/2
  edges()
 }
 nav.addEventListener('scroll',edges,{passive:true})
 if(typeof ResizeObserver!=='undefined')new ResizeObserver(centerView).observe(nav)
 const routeBox=$('bayRoutes'),choice=$('routeChoice'),inspect=$('routeInspect')
 function saveView(route=''){
  const hash='#'+car+(active==='overview'?'':'-'+active)+(route?'-'+route:'')
  if(location.hash!==hash)try{history.replaceState(history.state,'',hash)}catch{}
 }
 function traceRoute(){
  const ids=visible(car,active)
  const id=choice.value,p=parts[id],selected=id?[id,...(p.connects||[]).map(k=>car+'_'+k)]:ids.filter(k=>routeView(active,parts[k]))
  saveView(id?p.key:'')
  const [,angle,zoom]=views[active]
  inspect.hidden=!id
  $('routeNote').textContent=id?p.connects.map(k=>parts[car+'_'+k].name.replace(' · '+car.toUpperCase(),'')).join(' ↔ ')+' · Illustrative':active==='hvac'&&car==='gg'?'Heater core, evaporator and blower · Estimated routing':routeNotes[active]
  if((active==='hydraulics'||active==='fuel')&&!id){
   get().modeBL(ids,ids,angle,zoom,null,true)
   return
  }
  const focus=id?[id]:selected
  // Look between the two housings. An outside view hides the feed
  // behind the compressor and can make a seated line look disconnected.
  const direction=p?.key==='turboFeed'?[-.49,.81,.994]:
   p?.key==='turboReturn'?[.175,-.59,1]:
   p?.key==='psReturn'?[.57,.73,.86]:
   p?.key==='psPressure'?[.45,.91,-.75]:
   p?.key==='wgSource'?[1,.25,-.522]:angle
  // The engine end remains in the scene and in the endpoint labels.
  // Keep the block translucent on close-ups as well as the overview.
  const opaque=active==='oil'?selected.filter(k=>k!==car+'_block'):selected
  get().modeBL(ids,focus,direction,id ? .665 : zoom,opaque,true)
 }
 choice.onchange=traceRoute
 inspect.onclick=()=>{if(choice.value)openPart(choice.value)}
 function routes(ids,route){
  const keys=ids.filter(k=>routeView(active,parts[k])&&parts[k].connects)
  choice.replaceChildren(new Option(routeHeadings[active],''))
  for(const k of keys)choice.add(new Option(parts[k].name.replace(' · '+car.toUpperCase(),''),k))
  // Accept only routes from the active model and view. Unknown routes
  // fall back to the complete circuit, including when following old links.
  choice.value=keys.find(id=>parts[id].key===route)||''
  routeBox.hidden=false
  traceRoute()
 }
 const section=$('genControls'),play=$('genPlay'),angle=$('genAngle')
 const position=deg=>{
  angleDeg=deg
  angle.value=String(Math.round(deg))
  $('genDegree').value=Math.round(deg)+'°'
  get().moveCrank(gen1Pose(car,deg*Math.PI/180))
 }
 const stop=()=>{
  if(frame)cancelAnimationFrame(frame)
  frame=0
  play.textContent='Rotate'
 }
 function leave(){
  stop()
  brakes.stop()
  routeBox.hidden=true
  if(!section.hidden){get().moveCrank(gen1Pose(car,0));get().moveCrank([])}
  section.hidden=true
 }
 angle.oninput=()=>{stop();position(Number(angle.value))}
 play.onclick=()=>{
  if(frame)return stop()
  let t=performance.now()
  const tick=now=>{
   if(document.body.dataset.preset!==car)return leave()
   position((angleDeg+Math.min(50,now-t)*.079)%720)
   t=now
   frame=requestAnimationFrame(tick)
  }
  play.textContent='Pause'
  frame=requestAnimationFrame(tick)
 }
 const add=(tag,text,host=body)=>{
  const el=document.createElement(tag)
  if(text)el.textContent=text
  host.append(el)
  return el
 }
 const link=(label,href,host=body)=>{
  const el=add('a',label+' ↗',host)
  el.href=href;el.target='_blank';el.rel='noopener noreferrer'
  return el
 }
 function render(){
  const spec=vehicles[car],ids=familyIds(parts,car),term=query.value.trim().toLowerCase()
  body.replaceChildren()
  $('familyHeading').textContent=spec.year+' '+spec.title
  if(!term){
   const dl=add('dl')
   for(const [key,value] of [
    ['Engine','Gen 1 · MZR 2.3 DISI Turbo'],['Bore × stroke','87.5 × 94 mm'],['Body',spec.type],['Drivetrain',spec.drive+' · '+spec.gear],
    ['Length × width × height',spec.dimensions.slice(0,3).join(' × ')+' mm'],['Wheelbase',spec.dimensions[3]+' mm'],
    ['Track · front / rear',spec.track.join(' / ')+' mm'],['Brake discs',spec.brakes.join(' / ')+' mm'],
    ['Front suspension',spec.suspension],['Tyres',spec.tyre]
   ]){add('dt',key,dl);add('dd',value,dl)}
   link('Mazda specifications',spec.specification)
   link('Mazda press photo',car==='gg'?'https://newsroom.mazda.com/en/publicity/release/2004/200409/0923e.html':'https://newsroom.mazda.com/en/publicity/release/2006/200606/060606.html')
   link('Workshop index',source(car))
   if(car==='gg'){
    link('Mazda engine bay · owner’s manual 8-11','https://www.mazdausa.com/siteassets/pdf/owners-optimized/2006/mazdaspeed6/2006-mazdaspeed6-owners-manual.pdf#page=263')
    link('Mazda engine bay · stock photo','https://news.mazdausa.com/download/2006_MAZDASPEED6-1.jpg')
   }else{
    link('Mazda engine bay · owner’s manual 8-17, lower figure','https://www.mazdausa.com/siteassets/pdf/owners-optimized/2007/mzdspeed3/2007-mazda3-owners-manual.pdf#page=291')
    link('Mazda intercooler and intake · engine cutaway','https://news.mazdausa.com/download/2007_ms3-engine-1.jpg')
    link('Mazda powertrain · engine and transaxle','https://news.mazdausa.com/download/2007_ms3-engine-2.jpg')
   }
   add('h3','Technical review in progress')
   add('p','The geometry test measures axles, tyre diameter, track, brake discs and the body envelope. It also checks the drive layout. A link to a drawing identifies the assembly. It does not confirm dimensions, exact routing or fitment.')
   add('p','The links below use the US Mazdaspeed manual. Dimensions use European Mazda literature. The cutaway shows crank and cam rotation with stationary valves and chain. Hose paths, wire locations, internal clearances and VIN-specific fitment remain under review. BL procedures are available only with the BL selected.')
  }
  const rows=sections(car).filter(k=>(titles[k]+' '+(spec.notes[k]||'')).toLowerCase().includes(term))
  if(rows.length)add('h3','Workshop manual · '+rows.length+(rows.length===1?' section':' sections'))
  for(const k of rows){
   const r=add('div')
   link(titles[k],source(car,k),r)
   const count=ids.filter(id=>parts[id].section===k).length
   add('small',[spec.notes[k],count?count+(count===1?' model group':' model groups'):'Reference only'].filter(Boolean).join(' · '),r)
  }
  const selected=ids.filter(id=>(parts[id].name+' '+parts[id].system+' '+(titles[parts[id].section]||'')).toLowerCase().includes(term))
  if(selected.length)add('h3','Select a part · '+selected.length+(selected.length===1?' group':' groups'))
  if(!rows.length&&!selected.length)add('p','No matches in this vehicle.')
  for(const id of selected){
   const p=parts[id],button=add('button',p.name)
   button.onclick=()=>{
    dialog.close()
    if(!visible(car,active).includes(id)||active==='overview'||p.connects&&routeViews.has(inspectionView(p)))set(car,inspectionView(p),p.connects?p.key:null)
    openPart(id)
   }
  }
 }
 const manual=()=>{if(!vehicles[car])return;query.value='';render();dialog.showModal();dialog.scrollTop=0}
 query.oninput=render
 $('familyClose').onclick=()=>dialog.close()
 $('familyName').onclick=manual
 dialog.addEventListener('keydown',e=>e.stopPropagation())
 dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()})
 const powerUnit=p=>['engine','air','fuelRail','ignition'].includes(p.system)||['hotManifold','heat','heatLower','manifoldGasket','neck','thermostat','tbFeed','tbReturn','tbBypass','psPump','waterPump','oilCooler','oilCoolerWater','oilCoolerPipe','turboPipe','turboWater','egr','turboEgr','oilThermo','oilWater','egrWater'].includes(p.key)
 const removed=new Set(['icCover','cooler','boost','cold','bypass','recirc','vacuum','airbox','suction','maf','breather','wgReturn','heat','heatLower','resonator'])
 function visible(code,view){
  if(view==='sockets'||view==='socketsr')return [code+(view==='sockets'?'_tailL':'_tailR')]
  if(view==='washer')return (code==='bk'?['washer','washerFront','washerRear']:['washer']).map(k=>code+'_'+k)
  if(view==='brakes')return brakeScene(code).ids
  return familyIds(parts,code,p=>view==='internals'?p.sectionOnly:
   p.sectionOnly?false:
   view==='pump'?pumpParts.includes(p.key):
   view==='fuel'?routeView(view,p)||['manifold','relay','pumpRelay','pumpSpeedRelay','pumpResistor'].includes(p.key):
   view==='boost'?controlParts.includes(p.key)||p.key==='suction':
   view==='oil'?oilParts.includes(p.key)||['block','transferTurbo','transferCooler','egrWater','egr','turboPipe','turboWater','turboEgr'].includes(p.key):
   view==='cabin'?p.system==='cabin'||p.system==='hvac'&&!['acCompressor','condenser','acLow','acHigh','acLiquid','heaterFeed','heaterReturn'].includes(p.key):
   view==='rearwire'?routeView(view,p)||['floor','roof','seatPartition','relay','tank'].includes(p.key):
   view==='shroud'?p.key!=='hood'&&p.key!=='icCover':
   view==='wiring'?p.key!=='hood'&&p.key!=='relayLid':
   (view==='bay'||view==='hvac')?p.key!=='hood':
   view==='engine'?powerUnit(p)||['acCompressor'].includes(p.key)||['psPump','psBottle','psFeed'].includes(p.key):
   view==='core'?powerUnit(p)&&!removed.has(p.key):
   view==='cooling'?p.system==='cooling'||['head','tb','block','transferCooler','snail','oilAdapter','oilFilter','egr'].includes(p.key):
   view==='exhaust'?p.system==='exhaust'||p.key==='snail':
   view==='drive'?['drive','gear'].includes(p.system):
   view==='suspension'?['suspension','brakes','axles'].includes(p.system):
   view==='hydraulics'?p.system==='hydraulics'||p.system==='brakes'||['rack','belt','manifold'].includes(p.key):
   view==='under'?!['skin','cabin'].includes(p.system):true)
 }
 function show(code,key,route){
  leave()
  car=code
  active=validFamilyView(key,car)?key:'overview'
  const f=vehicles[code],ids=visible(code,active),[,angle,zoom]=views[active]
  const direction=active==='overview'?(car==='bk'?[.721,.187,1]:[.779,.166,1]):angle
  $('familyName').textContent=f.year+'  /  Gen 1   ·   '+f.drive+'  ·  '+f.gear+'   ›'
  for(const b of nav.children){
   b.hidden=!validFamilyView(b.dataset.angle,car)
   b.setAttribute('aria-pressed',String(b.dataset.angle===active))
  }
  syncViews()
  if(!routeViews.has(active))saveView()
  const photo=active==='bay'||active==='shroud'
  const focus=active==='lamps'?['tailL']:photo?['aprons','upperPanel','bulkhead',active==='shroud'?'cooler':'icCover']:active==='core'?['camCover','manifold','snail','pumpHP','belt']:null
  if(active==='brakes')brakes.start(car)
  else if(routeViews.has(active))routes(ids,route)
  else {
   const portrait=globalThis.matchMedia?.('(orientation: portrait)').matches
   const margin=active==='overview'&&portrait ? .89 : zoom
   get().modeBL(ids,focus?focus.map(k=>car+'_'+k):ids,photo?bayLook[car]:direction,margin,null,true,photo&&car)
  }
  // Repeat after fonts and the new model's tabs have settled.
  centerView()
  if(typeof requestAnimationFrame==='function')requestAnimationFrame(centerView)
  if(active==='internals'){section.hidden=false;position(26)}
 }
 return {show,manual,leave}
}
