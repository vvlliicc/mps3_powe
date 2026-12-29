import {service} from './underhood.js'
import {doc} from './bodybook.js'
import {plates} from './plates.js'
import figure,{locations,assembly} from './figure820.js'
// Marker centres in Mazda ESI 01-13. The page index is explicit: the
// printed numbers have different meanings in the two workshop figures.
export const drawings=[
 {file:locations,w:613,h:672,tab:'Intake · 12',name:'Intake and boost',points:[[275,180],[522,227],[550,388],[276,485],[230,485],[39,313],[534,102],[570,128],[470,195],[163,536],[241,593],[190,630]]},
 {file:figure,w:1304,h:552,tab:'Overview · 8-20',name:'Engine bay',points:service.map(r=>r.slice(2,4))},
 {file:assembly,w:608,h:866,tab:'Assembly · 33',name:'Intake and turbo assembly',points:[[510,482],[355,355],[588,549],[359,444],[588,646],[588,769],[179,732],[264,793],[378,793],[258,13],[288,64],[382,85],[334,548],[323,234],[508,348],[283,331],[177,602],[113,365],[8,459],[66,399],[29,508],[448,260],[452,320],[415,184],[500,135],[320,479],[323,298],[246,389],[513,209],[530,132],[485,193],[429,269],[338,274]]}
]
const $=id=>document.getElementById(id)
export function openDrawing(start,choose){
 const dialog=$('baySheet'),image=$('manualBay'),dots=$('figureBay'),rows=$('listBay'),tabs=$('bayTabs')
 const done=(i,part='')=>{dialog.close();choose(i,part)}
 function render(i){
  const d=drawings[i],page=plates.engine[i],guide=i===1
  dialog.dataset.sheet=String(i)
  $('bayTitle').textContent=d.name
  $('linkBay').href=guide?page.ref:doc(page.ref)
  $('linkBay').textContent=guide?'Mazda USA · Owner’s Manual · 8-20 ↗':'Mazda ESI · '+page.fig+' ↗'
  $('toBayIndex').onclick=()=>done(i)
  $('bayHint').textContent=guide?'Select a marker or row 3D. Yellow reference numbers added for navigation.':'Select a factory number. Numbers apply to this illustration Mazda.'
  dots.replaceChildren(image);rows.replaceChildren();tabs.replaceChildren()
  for(let k of [1,0,2]){
   const b=document.createElement('button');b.textContent=drawings[k].tab;b.setAttribute('aria-pressed',String(i===k))
   b.onclick=()=>render(k);tabs.append(b)
  }
  image.src=d.file;image.width=d.w;image.height=d.h;image.alt='Mazda · '+d.name+' · MZR 2.3 DISI Turbo · '+page.fig
  d.points.forEach(([x,y],q)=>{
   const {id,n,name}=page.rows[q],label=guide?service[q][1]:name
   const dot=document.createElement('button'),row=document.createElement('button'),num=document.createElement('b')
   dot.textContent=num.textContent=n;dot.title=label
   dot.setAttribute('aria-label',(guide?'':n+' · ')+label+' in figure')
   dot.style.left=(x/d.w*100)+'%';dot.style.top=(y/d.h*100)+'%'
   row.append(num,label);dot.onclick=row.onclick=()=>done(i,id)
   for(let [b,other] of [[dot,row],[row,dot]]){
    for(let event of ['pointerenter','focus'])b.addEventListener(event,()=>other.classList.add('locate'))
    for(let event of ['pointerleave','blur'])b.addEventListener(event,()=>other.classList.remove('locate'))
   }
   dots.append(dot);rows.append(row)
   // The vacuum hose is called out at both ends of the drawing.
   if(i===2&&n===22){
    const end=dot.cloneNode(true);end.style.left=503/608*100+'%';end.style.top=288/866*100+'%'
    end.setAttribute('aria-label','22 · '+name+' · opposite end')
    end.onclick=dot.onclick;dots.append(end)
   }
  })
  dialog.scrollTop=0
 }
 render(start);dialog.showModal()
}
