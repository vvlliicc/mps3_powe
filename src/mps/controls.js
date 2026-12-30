import {gen1Pose} from './gen1-section.js'
import {vehicles,titles,source,sections,familyIds} from './vehicles.js'
const $=id=>document.getElementById(id)
const views={
 overview:['3/4',[.858,.211,1],.746],
 bay:['Engine bay',[-.278,1,.706],1.024],
 wiring:['Bay wiring',[.06,1,.711],.774],
 hvac:['A/C & heater',[-.276,.827,1],.72],
 engine:['Gen 1',[.446,.784,1],.78],
 core:['Intercooler off',[.383,.931,.721],.663],
 internals:['Internals',[-.466,.336,1],.574],
 front:['Front',[.001,.071,1],.63],
 side:['Side',[1,.055,.001],.843],
 rear:['Rear',[.001,.061,-1],.686],
 back:['Rear ¾',[.948,.225,-1],.769],
 under:['Underbody',[.001,-1,.016],.762],
 cooling:['Cooling',[.59,.854,.868],.777],
 exhaust:['Exhaust',[.996,-.647,.389],.786],
 drive:['Drivetrain',[.57,.89,.39],.704],
 hydraulics:['Hydraulics',[.344,1,.956],.739],
 suspension:['Suspension',[.673,.439,1],.737]
}
const routeViews=new Set(['wiring','hvac','hydraulics'])
const routeHeadings={wiring:'All bay branches',hvac:'All A/C and heater lines',hydraulics:'All hydraulic lines'}
const routeNotes={
 wiring:'Display colours only · Pin assignments unverified',
 hvac:'Estimated line paths · Cabin internals omitted',
 hydraulics:'Illustrative routes · Wheel circuits omitted'
}
export const validFamilyView=(key,car)=>Object.hasOwn(views,key)&&(key!=='wiring'||car==='gg')
const routeView=(key,p)=>key==='wiring'?p.bayBranch||p.key==='coilLoom':p.system===key
const bayAngle=[.001,1,.556]

export function familyControls({parts,set,get,openPart}){
 let car='',active='',frame=0,angleDeg=0
 const dialog=$('familyManual'),body=$('familyContent'),nav=$('familyViews'),query=$('familySearch')
 for(const [key,[label]] of Object.entries(views)){
  const b=document.createElement('button')
  b.type='button';b.textContent=label;b.dataset.angle=key
  b.onclick=()=>set(car,key)
  nav.append(b)
 }
 const routeBox=$('bayRoutes'),choice=$('routeChoice'),inspect=$('routeInspect')
 function traceRoute(){
  const ids=visible(car,active)
  const id=choice.value,p=parts[id],selected=id?[id,...(p.connects||[]).map(k=>car+'_'+k)]:ids.filter(k=>routeView(active,parts[k]))
  const [,angle,zoom]=views[active]
  inspect.hidden=!id
  $('routeNote').textContent=id?p.connects.map(k=>parts[car+'_'+k].name.replace(' · '+car.toUpperCase(),'')).join(' ↔ ')+' · Illustrative':routeNotes[active]
  if(active==='hydraulics'&&!id){
   get().modeBL(ids,ids,angle,zoom,null,true)
   return
  }
  const focus=id?[id]:selected
  get().modeBL(ids,focus,angle,id ? .665 : zoom,selected,true)
 }
 choice.onchange=traceRoute
 inspect.onclick=()=>{if(choice.value)openPart(choice.value)}
 function routes(ids){
  const keys=ids.filter(k=>routeView(active,parts[k])&&parts[k].connects)
  choice.replaceChildren(new Option(routeHeadings[active],''))
  for(const k of keys)choice.add(new Option(parts[k].name.replace(' · '+car.toUpperCase(),''),k))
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
    if(!visible(car,active).includes(id))set(car,p.sectionOnly?'internals':p.bayBranch?'wiring':p.system==='hvac'?'hvac':powerUnit(p)?'engine':['bay','electrics'].includes(p.system)?'bay':'overview')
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
 const powerUnit=p=>['engine','air','fuelRail','ignition'].includes(p.system)||['hotManifold','heat','manifoldGasket','neck','thermostat','tbFeed','tbReturn','tbBypass','psPump','waterPump','oilCooler','oilCoolerWater','oilCoolerPipe','turboPipe','turboWater','egr','turboEgr','oilThermo','oilWater','egrWater'].includes(p.key)
 const removed=new Set(['icCover','cooler','boost','cold','bypass','recirc','vacuum','airbox','suction','maf','breather','wgReturn','heat'])
 function visible(code,view){
  return familyIds(parts,code,p=>view==='internals'?p.sectionOnly:
   p.sectionOnly?false:
   (view==='bay'||view==='wiring'||view==='hvac')?p.key!=='hood':
   view==='engine'?powerUnit(p)||['acCompressor'].includes(p.key)||['psPump','psBottle','psFeed'].includes(p.key):
   view==='core'?powerUnit(p)&&!removed.has(p.key):
   view==='cooling'?p.system==='cooling'||['head','tb','block','transferCooler','snail','oilAdapter','oilFilter','egr'].includes(p.key):
   view==='exhaust'?p.system==='exhaust'||p.key==='snail':
   view==='drive'?['drive','gear'].includes(p.system):
   view==='suspension'?['suspension','brakes','axles'].includes(p.system):
   view==='hydraulics'?p.system==='hydraulics'||['rack','belt','manifold'].includes(p.key):
   view==='under'?!['skin','cabin'].includes(p.system):true)
 }
 function show(code,key){
  leave()
  car=code
  active=validFamilyView(key,car)?key:'overview'
  const f=vehicles[code],ids=visible(code,active),[,angle,zoom]=views[active]
  $('familyName').textContent=f.year+'  /  Gen 1   ·   '+f.drive+'  ·  '+f.gear+'   ›'
  for(const b of nav.children){
   b.hidden=!validFamilyView(b.dataset.angle,car)
   b.setAttribute('aria-pressed',String(b.dataset.angle===active))
  }
  const hash='#'+car+(active==='overview'?'':'-'+active)
  if(location.hash!==hash)try{history.replaceState(history.state,'',hash)}catch{}
  const focus=active==='bay'?['aprons','upperPanel','bulkhead','icCover']:active==='core'?['camCover','manifold','snail','pumpHP','belt']:null
  const photo=active==='bay'
  if(routeViews.has(active))routes(ids)
  else get().modeBL(ids,focus?focus.map(k=>car+'_'+k):ids,photo&&car==='gg'?bayAngle:angle,zoom,null,true,photo&&car)
  const current=nav.querySelector('[aria-pressed=true]')
  nav.scrollLeft=current.offsetLeft+current.offsetWidth/2-nav.clientWidth/2
  if(active==='internals'){section.hidden=false;position(26)}
 }
 return {show,manual,leave}
}
