import {brakeUI} from '../mps/brake-view.js'
import {familyControls} from '../mps/controls.js'
import {assemblyFor,leftInspection} from './service-view.js'
import {linkModel} from './model-picker.js'
import {motionUI} from './motion.js'
import {coolingUI} from './cool-view.js'
import {bareIds} from './bodybook.js'
// Garage views for the BL. Dimensions are nominal Mazda data, any 3D anchors are estimates.
import {parts,files} from '../js/car.js'
import {paint} from './kit.js'
import {booklet,spec} from './tasks.js'
import cat from './catalog.json'
const frame=bareIds
import {engineParts as motor,bayLayout,bayFit,bayLook,service} from './underhood.js'
import {openDrawing} from './manual.js'
const closeups={turbo:{label:'Turbo · K04',desc:'By the firewall, under the heat shield',ids:['turbo','actuator'],look:[1,.33,-.48],far:[.79,.43,-1]},throttle:{label:'Throttle body',desc:'At the intake manifold inlet, radiator side',ids:['throttle'],look:[1,.18,.314],far:[.82,.393,1]}}
const anchors={
 bk:['bkMPS'],gg:['ggMPS'],
 study:['ref2010','wheelFL','wheelRL'],
 bay:[...service.map(r=>r[0]),'shroud','tmic','maf','filter','airbox','strutTower','upperTie','hoses'],
 chassis:['frontBeam','strutTower','firewall','pan','panRails','spare','rearBody','bl12','aprons','subF','subR','upperTie'],
 motor:['tmic','filter','cover','hpfp','turbo','inlet','throttle','gearbox','actuator','alternator','rail','boostPipe','downpipe','belt','sump'],
 under:['sump','downpipe','exhaust','muffler','fuelTank','subF','subR','shaftFL','brakeFR','tyreRR','rack','spare','panRails'],
 bare:['radiator','upperTie','shroud','frontBeam','tyreFR','strutFL','wheelSteer','gearbox','seatL','rearSeats','muffler','fuelTank','tyreRL','pan'],
 car:['hood','scoop','wheelFL','lightL','windshield','frontDoorL','rearDoorL','mirrorL','tailL','spoiler','smile','fogL','roof','tyreRL','frontBadge']
}
const $=id=>document.getElementById(id)
export function initBL({get,openPart,home,closePart,bodyButtons,diagrams}){
 let photo=true,factory=true,mode='car',distance=0,numbered=false,pinEls=[],lastMode='',active=[]
 const brakes=brakeUI({get,openPart,closePart})
 const family=familyControls({parts,set,get,openPart,brakes})
 const motion=motionUI({get,set,closePart})
 $('refit').onclick=()=>{closePart(true);get().unhide('tmic');mark();draw()}
 const coolant=coolingUI({get,set,openPart,closePart})
 const pins=$('numbers'),slot=$('presets')
 const mark=()=>{
   for(const [id,o] of Object.entries(closeups))$(id+'Mode').setAttribute('aria-pressed',String(mode===id))
   $('wetPart').hidden=!closeups[mode]
   let c=closeups[mode];$('induct').hidden=!c
   if(c){$('inductName').textContent=c.label;$('inductDesc').textContent=c.desc;$('dist').textContent=['On engine','Isolate','Close up'][distance];}
   for(let b of slot.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.preset===mode||b===pins&&numbered||b.id==='casing'&&get()?.isHidden('shroud')))
   $('casing').hidden=!['motor','bay','bare'].includes(mode);$('casing').textContent=get()?.isHidden('shroud')?'Refit cover':'Remove cover'
   const offCore=get()?.isHidden('tmic')
   $('disconnected').hidden=!(offCore&&['motor','bay','car'].includes(mode))
   $('intercooler').hidden=!['motor','bay'].includes(mode)||!(offCore||get()?.isHidden('shroud'))
   $('intercooler').textContent=offCore?'Refit TMIC':'Remove TMIC'
   $('intercooler').setAttribute('aria-pressed',String(!!offCore))
   $('bayAngle').hidden=mode!=='bay'
   $('bayAngle').textContent=photo?'Top view':'Angled'
   $('modelHome').hidden=mode==='car'
   const other=mode==='bk'||mode==='gg'
   $('brand').textContent=other?parts[mode+'MPS'].name:'2013 Mazda 3 MPS BL'
   $('modelHome').textContent=other?'Back to BL':'Whole car'
   $('join').textContent=other?'Parts & manual':'Manual'
   const previous=document.body.dataset.preset
   if(!other&&(previous==='bk'||previous==='gg')&&location.hash.split('-')[0]==='#'+previous)linkModel('bl')
   if(mode==='brakes')linkModel('bl-brakes')
   else if(previous==='brakes'&&location.hash==='#bl-brakes')linkModel('bl')
   if(leftInspection(previous,mode,location.hash))linkModel(other?mode:'bl')
   document.body.dataset.preset=mode;slot.scrollLeft=0
 }
 function addPins(){
  let used=mode==='car'&&get()?.stripped()?'bare':mode
  if(used===lastMode)return
  active=anchors[used]||anchors.car;lastMode=used
  pinEls=active.map((id,i)=>{let b=document.createElement('button');b.className='pin';b.innerText=String(i+1);b.title=parts[id].name;b.setAttribute('aria-label',(i+1)+' · '+parts[id].name);b.onclick=()=>openPart(id);return b})
  $('markers').replaceChildren(...pinEls)
 }
 function draw(){
  if(!get()||document.body.dataset.part||document.body.dataset.mode!=='home')return
  if(mode==='motor')for(let id of Object.keys(closeups)){let p=get().projectBL(id);if(!p)continue;const el=$(id+'Pin');el.style.left=Math.min(88,Math.max(11,p[0]*100))+'%';el.style.top=Math.min(78,Math.max(14,p[1]*100))+'%'}
  if(!numbered||closeups[mode])return
  addPins();const {clientWidth:w,clientHeight:h}=$('view'),used=[]
  pinEls.forEach((b,i)=>{
   let p=get().projectBL(active[i]);b.hidden=!p;if(!p)return
   let x=p[0]*w,y=p[1]*h
   if(x<15||x>w-15||y<16||y>h-84||used.some(([a,c])=>Math.hypot(x-a,y-c)<30)){b.hidden=true;return}
   used.push([x,y]);b.style.transform='translate('+Math.round(x-12)+'px,'+Math.round(y-12)+'px)'
  })
 }
 function focus(){
   const c=closeups[mode],v=get()
   if(!c||!v)return
   v.modeBL(distance===2?c.ids:motor,distance===1?motor:c.ids,distance===1?c.far:c.look,distance===1?.737:.599,distance===2?null:[...c.ids,...(mode==='throttle'?['tbWaterA','tbWaterB','waterNeck','waterRail']:['waterFeed','waterBack','waterRail','egr'])])
   mark()
 }
 for(let id of Object.keys(closeups)){
   $(id+'Mode').onclick=$(id+'Pin').onclick=()=>set(id)
 }
 $('wetPart').onclick=()=>set('cooling',mode)
 $('dist').onclick=()=>{closePart(true);distance=(distance+1)%3;focus()}
 $('inductExit').onclick=()=>set('car')
 const baySight=()=>photo?[-.512,.96,.843]:bayLook
 $('bayAngle').onclick=()=>{
   photo=!photo
   get().angleBay(photo,baySight(),bayFit)
   $('reset').hidden=true;mark()
 }
 function showBay(keep=false){
   const v=get(),off=keep&&v.isHidden('shroud'),removed=keep&&v.isHidden('tmic')
   const surround=Object.keys(parts).filter(id=>parts[id].file!=='electro'&&!parts[id].study&&!['hood','scoop','ref2010'].includes(id))
   v.modeBL([...new Set([...surround,...bayLayout])],bayFit,baySight(),1.034,null,factory,photo)
   if(off)v.hide('shroud')
   if(removed)v.hide('tmic')
   $('bayFactory').setAttribute('aria-pressed',String(factory))
   $('bayCustom').setAttribute('aria-pressed',String(!factory))
   $('reset').hidden=true
   mark();draw()
 }
 $('bayFactory').onclick=()=>{factory=true;showBay(true)}
 $('bayCustom').onclick=()=>{factory=false;showBay(true)}
 const openBayDrawing=i=>openDrawing(i,(page,id)=>{
   if(page===1&&id){$('baySheet').close();get().showAll();showBay();openPart(id)}
   else diagrams('engine',{page,id})
 })
 $('bayPage').onclick=()=>openBayDrawing(1)
 $('bayFitment').onclick=()=>openBayDrawing(2)
 $('closeBay').onclick=()=>$('baySheet').close()
 $('baySheet').addEventListener('click',e=>{if(e.target===$('baySheet'))$('baySheet').close()})
 $('baySheet').addEventListener('keydown',e=>e.stopPropagation())
 function leaveMode(){
   if(mode==='bk'||mode==='gg')family.leave()
   if(mode==='mechanism')motion.off()
   if(mode==='cooling')coolant.off()
   if(mode==='brakes')brakes.stop()
 }
 function set(key,sub,route){
   if(!get())return
   closePart(true)
   const v=get()
   if(key===mode&&key!=='car'&&!sub)key='car'
   leaveMode()
   v.showAll();v.stripBody(false);v.raiseHood(false);mode=key
   if(closeups[mode]){distance=0;focus()}else if(mode==='car'){v.modeBL(null);v.overview({from:[36.7,12.88,36.85],at:[0,6.4,-12]})}
   else if(mode==='brakes')brakes.start('bl')
   else if(mode==='cooling')coolant.start(sub)
   else if(mode==='mechanism')motion.start(sub)
   else if(mode==='bay'){factory=true;photo=true;showBay()}
   else if(mode==='assembly'){
    const a=assemblyFor(sub,parts,route)
    v.modeBL(a.ids,a.fit||a.ids,a.look,a.margin,a.trace||null,true,false,sub)
   }
   else if(mode==='record'){v.modeBL([sub],[sub],[.57,.39,1],.646,null,true)}
   else if(mode==='study'){
    const ref=['ref2010',...Object.keys(parts).filter(id=>/^(tyre|wheel|brake|caliper|frontLiner|rearLiner)(FL|FR|RL|RR|L|R)$/.test(id))]
    v.modeBL(ref,ref,[.872,.445,1],.898,null,true)
   }
   else if(mode==='motor'){v.modeBL(motor,motor,[.432,1,.71],.72)}
   else if(mode==='chassis')v.modeBL(frame,frame,[.83,.72,1],.788)
   else if(mode==='under')v.modeBL(null,['tyreFL','tyreRR','bumperF','bumperR','frontDoorL','rearDoorR'],[.001,-1,.039],.759)
   // A hash change can briefly show the BL while switching from BK to GG.
   // Reveal the dock before measuring it. A same-size dock won't resize.
   mark()
   if(mode==='bk'||mode==='gg')family.show(mode,sub,route)
   bodyButtons();draw()
 }
 for(let b of slot.querySelectorAll('[data-preset]'))b.onclick=()=>set(b.dataset.preset)
 pins.onclick=()=>{numbered=!numbered;$('markers').hidden=!numbered;mark();draw()}
 $('casing').onclick=()=>{let v=get();if(!v)return;closePart(true);if(v.isHidden('shroud')){if(v.isHidden('tmic'))v.unhide('tmic');v.unhide('shroud')}else v.hide('shroud');mark();draw()}
 $('intercooler').onclick=()=>{let v=get();if(!v)return;closePart(true);if(v.isHidden('tmic'))v.unhide('tmic');else v.hide('tmic');mark();draw()}
 mark()
 return {draw,set,mark,manual:family.manual,clear(){if(mode!=='car'){leaveMode();mode='car';get()?.modeBL(null);get()?.stripBody(false);mark();return true}return false}}
}
export const sources=cat
export function paintPicker(store,refresh){
 let d=document.createElement('div');d.className='colours'
 const choose=(value)=>{paint.color.set(value);for(let b of d.children)b.setAttribute('aria-pressed',String(b.dataset.tint===value));store.set('paint',value);refresh()}
 for(let [name,c] of [['Silver','#838995'],['Graphite','#424853'],['Black','#181922'],['Red','#ad121b'],['White','#e7e7e6'],['Blue','#23518a']]){
  let b=document.createElement('button');b.style.backgroundColor=c;b.title=name;b.dataset.tint=c;b.setAttribute('aria-label',name);b.onclick=()=>choose(c);d.appendChild(b)
 }
 choose(store.get('paint')||'#ad121b')
 return d
}
export {booklet,spec}
