import {vehicles,titles,source,sections,familyIds} from './vehicles.js'
const $=id=>document.getElementById(id)
const views={
 overview:['3/4',[.888,.295,1],.724],
 front:['Front',[.001,.071,1],.63],
 side:['Side',[1,.055,.001],.843],
 rear:['Rear',[.001,.061,-1],.686],
 back:['Rear ¾',[.857,.295,-1],.718],
 under:['Underbody',[.001,-1,.016],.762],
 cooling:['Cooling',[.59,.854,.868],.777],
 engine:['Engine',[.49,.875,1],.783],
 exhaust:['Exhaust',[.996,-.647,.389],.786],
 drive:['Drivetrain',[.57,.89,.39],.704],
 suspension:['Suspension',[.673,.439,1],.737]
}
export const validFamilyView=key=>Object.hasOwn(views,key)

export function familyControls({parts,set,get,openPart}){
 let car='',active=''
 const dialog=$('familyManual'),body=$('familyContent'),nav=$('familyViews'),query=$('familySearch')
 for(const [key,[label]] of Object.entries(views)){
  const b=document.createElement('button')
  b.type='button';b.textContent=label;b.dataset.angle=key
  b.onclick=()=>set(car,key)
  nav.append(b)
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
    ['Body',spec.type],['Drivetrain',spec.drive+' · '+spec.gear],
    ['Length × width × height',spec.dimensions.slice(0,3).join(' × ')+' mm'],['Wheelbase',spec.dimensions[3]+' mm'],
    ['Track · front / rear',spec.track.join(' / ')+' mm'],['Brake discs',spec.brakes.join(' / ')+' mm'],
    ['Front suspension',spec.suspension],['Tyres',spec.tyre]
   ]){add('dt',key,dl);add('dd',value,dl)}
   link('Mazda specifications',spec.specification)
   link('Mazda press photo',car==='gg'?'https://newsroom.mazda.com/en/publicity/release/2004/200409/0923e.html':'https://newsroom.mazda.com/en/publicity/release/2006/200606/060606.html')
   link('Workshop index',source(car))
   add('h3','Technical review in progress')
   add('p','The geometry test measures axles, tyre diameter, track, brake discs and the body envelope. It also checks the drive layout. A link to a drawing identifies the assembly. It does not confirm dimensions, exact routing or fitment.')
   add('p','The links below use the US Mazdaspeed manual. Dimensions use European Mazda literature. Wiring, engine internals, cooling, HVAC and VIN-specific fitment remain unverified for this car. BL procedures are available only with the BL selected.')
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
    if(!visible(car,active).includes(id))set(car,'overview')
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
 function visible(code,view){
  return familyIds(parts,code,p=>view==='cooling'?p.system==='cooling':
   view==='engine'?(['engine','air','gear'].includes(p.system)&&p.key!=='shift')||p.hotSide:
   view==='exhaust'?p.system==='exhaust'||p.key==='snail':
   view==='drive'?['drive','gear'].includes(p.system):
   view==='suspension'?['suspension','brakes','axles'].includes(p.system):
   view==='under'?!['skin','cabin'].includes(p.system):true)
 }
 function show(code,key){
  car=code
  active=validFamilyView(key)?key:'overview'
  const f=vehicles[code],ids=visible(code,active),[,angle,zoom]=views[active]
  $('familyName').textContent=f.year+'  /  '+f.drive+'  ·  '+f.gear+'   ›'
  for(const b of nav.children)b.setAttribute('aria-pressed',String(b.dataset.angle===active))
  const hash='#'+car+(active==='overview'?'':'-'+active)
  if(location.hash!==hash)try{history.replaceState(history.state,'',hash)}catch{}
  get().modeBL(ids,ids,angle,zoom,null,true)
 }
 return {show,manual}
}
