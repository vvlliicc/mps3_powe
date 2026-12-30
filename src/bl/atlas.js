import {openDrawing} from './manual.js'
import {bayPoints} from '../bl/underhood.js'
import {plates} from './plates.js'
import {doc,datum,markPt,eu} from './bodybook.js'
import {control,plug,wirelabel,paintCodes,mapColor,pcmVariant} from './ewd.js'
import {parts,circuits} from '../js/car.js'
import {terminals} from './contacts.js'
const $=id=>document.getElementById(id)
const elem=(tag,c='',txt='')=>{let e=document.createElement(tag);e.className=c;e.textContent=txt;return e}
const btn=(txt,tap,c='')=>{let e=elem('button',c,txt);e.onclick=tap;return e}
const hot=(el,on)=>el.setAttribute('aria-pressed',String(on))
const ns='http://www.w3.org/2000/svg'
function svg(tag,attrs){
 let e=document.createElementNS(ns,tag)
 for(let k in attrs)e.setAttribute(k,attrs[k])
 return e
}
const refUrl=r=>typeof r==='number'?doc(r):r
const keys={body:'Body',engine:'Engine',electric:'Wiring'}
const thermal={turbo:[.89,.361,-.53],actuator:[.842,-.12,-.649],throttle:[1,.175,.324],wastegate:[.73,.63,-.944],hpfp:[.979,.513,.384],manifold:[.11,.5,-1],app:[.43,.31,-1]}
const fixed={...bayPoints,turbo:[-.052,5.02,-2.837],throttle:[1.687,4.379,3.633],bpv:[2.492,6.823,3.747],inlet:[-1.693,4.521,3.931],vAct:[1.069,5.211,3.391],actuator:[-.13,4.185,-3.041]}
function drawStrip(select,sel){
 // Each station of the plan is plotted to scale. The highlighted pair is also tracked on the 3D view.
 let s=svg('svg',{viewBox:'0 0 346 112',class:'floorPlot',role:'img','aria-label':'Underbody plan. Front of vehicle on the left'})
 const pts=datum.map(r=>[17+r.z*.081, r.width*.0405])
 let points=[...pts.map(([x,y])=>x+','+(56-y)),...pts.slice().reverse().map(([x,y])=>x+','+(56+y))]
 s.append(svg('polygon',{points:points.join(' '),fill:'#7694a420',stroke:'#8b9ca5','stroke-width':1.3}),svg('path',{d:'M6 56H340',stroke:'#b8c3c66e','stroke-dasharray':'6 3'}))
 pts.forEach(([x,y],i)=>{
  const c=i===sel?'#ffce34':'#cbd6df',g=svg('g',{})
  g.append(svg('path',{d:'M'+x+' '+(56-y)+'V'+(56+y),stroke:c,'stroke-width':i===sel?2:1,opacity:i===sel?1:.48}))
  for(let a of [-1,1])g.append(svg('circle',{cx:x,cy:56+a*y,r:i===sel?3.9:2.4,fill:c}))
  let text=svg('text',{x,y:Math.max(11,50-y),fill:c,'text-anchor':'middle','font-size':12,'font-weight':600});text.textContent=datum[i].key
  g.append(text,svg('rect',{x:x-7,y:0,width:14,height:112,fill:'transparent',cursor:'pointer'}));g.onclick=()=>select(i);s.append(g)
 })
 return s
}
export function openBook(v,root,kind,goTo,exit,openCircuit){
 let list,page,row=-1,near=false,pins=[],tabs=[]
 let source,header,detail,controlBtns,group,nav
 const stage=elem('section','blLayer'),lines=svg('svg',{class:'blPoints','aria-hidden':true,width:'100%',height:'100%'}),floating=elem('div','blDock'),nameplate=elem('div','blName')
 $('view').append(stage);stage.append(lines,floating,nameplate)
 document.body.dataset.book=kind
 const overview=()=>{near=false;choose(-1)}
 const nearB=btn('Close up',()=>{near=!near;update()})
 const allB=btn('Overview',overview)
 const eMap=btn('Circuit PCM',()=>{let id=page.rows[row]?.id;if(id&&circuits[id])openCircuit(id)})
 const exitB=btn('Back to car',exit)
 const arrows=[btn('‹',()=>step(-1)),btn('›',()=>step(1))]
 arrows.forEach((a,i)=>a.setAttribute('aria-label',i?'Next item':'Previous item'))
 floating.append(exitB,nearB,allB,eMap,...arrows)
 function step(k){choose(row<0?(k===1?0:page.rows.length-1):(row+page.rows.length+k)%page.rows.length,true)}
 function section(k,idx=0,to=''){
  kind=k;document.body.dataset.book=kind
  nav=elem('div','blTabs')
  for(let key of Object.keys(keys)){let b=btn(keys[key],()=>section(key));hot(b,key===kind);nav.append(b)}
  group=elem('select','blPicker');group.setAttribute('aria-label','Illustration Mazda')
  plates[k].forEach((f,i)=>{let option=elem('option','',f.title);option.value=i;group.append(option)})
  group.onchange=()=>change(+group.value)
  controlBtns=elem('div','blCtrl')
  source=elem('a','blDoc');source.target='_blank';source.rel='noopener'
  header=elem('div','blHeader')
  detail=elem('div','blDescr')
  list=elem('div','blRows')
  root.replaceChildren(nav,group,source,header,detail,controlBtns,list)
  change(idx,to)
 }
 function change(idx,to){
  $('sheet').scrollTop=0
  group.value=idx;page=plates[kind][idx];near=false;
  list.replaceChildren();header.replaceChildren()
  if(page.flow){
   let flow=elem('div','blFlow')
   for(let [i,txt] of [[4,'Intake'],[2,'Filter'],[8,'Turbo'],[0,'TMIC'],[11,'Throttle'],[5,'Manifold']]){
    if(i!==4)flow.append(' → ')
    flow.append(btn(txt,()=>choose(i,true)))
   }
   const ref=elem('a','','Airflow ↗');ref.href=doc(1833);ref.target='_blank';ref.rel='noopener'
   header.append(flow,ref)
  }
  tabs=page.rows.map((r,i)=>{
   const b=btn('',()=>choose(i),'blRow')
   b.dataset.k=i
   if(!page.plain)b.append(elem('span','blNo',String(r.n)))
   const txt=elem('span','',r.name)
   if(page.wire)txt.append(elem('small','',r.id==='throttle'?'0140-712 · 6 terminals':circuits[r.id].pins.join(' · ')))
   b.append(txt)
   if(r.value)b.append(elem('b','',r.value+' mm'))
   if(r.layers)b.append(elem('small','',[...new Set(r.layers.map(l=>l.t.replace('.',',')))].join(' / ')+' mm'))
   list.append(b);return b
  })
  let i=to?page.rows.findIndex(r=>r.ids?.includes(to)):page.dim?0:page.wire?page.rows.findIndex(r=>r.id==='throttle'):-1
  choose(i);$('sheet').scrollTop=0
 }
 function choose(i,scroll=false){
   row=i;near=false;update();$('sheet').scrollTop=0
   if(scroll&&page.body&&tabs[i]){let sh=$('sheet'),r=tabs[i].getBoundingClientRect(),a=sh.getBoundingClientRect()
    if(r.top<a.top||r.bottom>a.bottom)sh.scrollTop+=r.top-a.top-a.height/2}
 }
 function redraw(){
  const r=page.rows[row],ids=page.ids
  let focus=r?.ids,look=page.look,fit=page.fit,show=ids,hl=null,margin=page.plain?.685:.754
  if(page.wire){
   let e=row===-1?page.rows.flatMap(b=>b.ids):focus
   show=[...new Set([...ids,...e])];hl=e
   fit=row===-1?show:e;look=[.34,.918,.608]
   if(near&&r){show=e;fit=e;look=[.552,.591,1]}
  }else if(focus){
   hl=focus;show=[...new Set([...ids,...focus])]
   if(r.id==='app')fit=show
   if(near){show=fit=focus;hl=null;look=thermal[r.id]||(page.body?[.82,.667,.883]:[.577,.593,1]);margin=.615}
   else if(thermal[r.id]){
    look=thermal[r.id]
    if(['throttle','actuator','turbo','wastegate'].includes(r.id)){fit=focus;margin=.44}
   }
  }else if(page.ref===4583&&near){look=[1,.13,-.006];margin=.801}
  else if(page.dim&&near){look=[.938,.873,1]}
  v.modeBL(show,fit,look,margin,hl,true)
 }
 function update(){
   const r=page.rows[row]
   tabs.forEach((b,i)=>hot(b,i===row))
   detail.replaceChildren();controlBtns.replaceChildren()
   source.href=refUrl(r?.ref||page.ref)
   source.textContent=(page.wire?'Mazda EWD · '+(control[r?.id]?.ref||page.fig):'Mazda · '+page.fig)+' ↗'
   allB.hidden=!r||page.dim
   nearB.hidden=!r;nearB.textContent=page.ref===4583?(near?'Bottom':'Side'):page.dim?(near?'Projection':'In 3D'):near?'Installed':'Isolate'
   eMap.hidden=!(r&&circuits[r.id]);if(r?.id==='turbo'){eMap.hidden=false;eMap.textContent='Boost control';eMap.onclick=()=>openCircuit('wastegate')}else{eMap.textContent='Circuit PCM';eMap.onclick=()=>openCircuit(r.id)}
   nameplate.hidden=!r;nameplate.textContent=r?((page.plain?'':r.n+'   ·   ')+r.name+(r.layers?' · '+r.layers.map(l=>l.t.replace('.',',')).join('/')+' mm':'')):''
   if(page.ref===4583)header.replaceChildren(drawStrip(i=>choose(i),row))
   if(r&&!page.wire){
    detail.append(elem('b','',(page.plain?'':r.n+' · ')+r.name+(r.value?' · '+r.value+' mm':'')))
    if(r.detail)detail.append(elem('p','',r.detail))
   }else if(page.wire&&r){
    detail.append(elem('b','',r.name+(plug[r.id]?' · 0140-'+plug[r.id]:'')))
    let cm=circuits[r.id]
    for(let p of cm.pins.filter(p=>p!=='2X')){
     let item=elem('div','blWire'),a=elem('b','',p),b=elem('span','',mapColor[p]||'—')
     if(mapColor[p])b.style.borderLeftColor=paintCodes[mapColor[p]][1]
     item.append(a,b,elem('span','',terminals[p]+(pcmVariant(p)?' · variant, unused on 0140-7i':'')));detail.append(item)
    }
    if(cm.pins.includes('2X'))detail.append(elem('p','','2X — shared wire shield. Separate from sensor terminals.'))
   }else detail.append(elem('p','',page.info))
   if(page.body){
    for(let [start,txt] of [[0,'Front'],[29,'Pillars'],[54,'Doors'],[64,'Roof'],[71,'Floor']])controlBtns.append(btn(txt,()=>choose(start,true)))
   }
   if(page.wire){
    for(let [id,n] of [['throttle','Throttle'],['wastegate','Boost'],['rail','Rail'],['hpfp','HPFP']])controlBtns.append(btn(n,()=>choose(page.rows.findIndex(q=>q.id===id))))
   }
   if(!page.wire&&kind==='engine'){
    if(plates.engine.indexOf(page)<3)controlBtns.append(btn('Figure Mazda',()=>openDrawing(plates.engine.indexOf(page),(j,id)=>section('engine',j,id))))
    for(let [z,label] of [[0,'Boost'],[2,'Assembly'],[3,'Exhaust'],[4,'Cooling']])controlBtns.append(btn(label,()=>change(z)))
   }
   const note=page.wire?'Colors at PCM. Routes in 3D are approximate. Check equipment by VIN.':page.dim?'Values from the drawing Mazda. Points in 3D are approximate. See the workshop drawing for measurements.':page.body?'Numbers and thickness — Mazda 5HB, Europe. Panel shapes are approximate.':'Item numbers vary by illustration. Approximate geometry.'
   controlBtns.append(elem('p','',note))
   for(let p of pins)p.remove();pins=[];lines.replaceChildren()
   redraw()
   if(page.dim)measureLines()
   else if(!page.wire&&!page.body&&!near&&row<0){
    for(let [i,item] of page.rows.entries()){
      let b=btn(page.plain?(['Coolant','Oil','Brakes and clutch','Battery','Fuses','Washer','Power steering','Dipstick'][i]||item.name):String(item.n),()=>choose(i,true),'blPin')
      hot(b,i===row);b.title=item.name;b.setAttribute('aria-label',item.n+' · '+item.name);b.leader=svg('line',{stroke:'#ffd658','stroke-width':1.3})
      b.origin=svg('circle',{r:2.6,fill:'#ffd658',stroke:'#15171a','stroke-width':.9})
      lines.append(b.leader,b.origin);stage.append(b);pins.push(b)
    }
   }
   draw()
 }
 let segs=[]
 function measureLines(){
   segs=[]
   for(let [i,r] of page.rows.entries()){
    let selected=i===row,drawAll=page.ref===4583||page.ref===4592||page.ref===4586
    if(!drawAll&&!selected)continue
    let color=selected?'#ffcf35':'#cde5ef'
    let g=svg('g',{opacity:selected?'1':'.57'}),l=svg('line',{stroke:color,'stroke-width':selected?2.5:1.25,'stroke-dasharray':selected?'none':'4 3'})
    g.append(l)
    let dots=r.pts.map((p,j)=>{
      let d=svg('circle',{r:selected?6:3,fill:color,stroke:'#17222b','stroke-width':1})
      g.append(d);return d
    })
    let text=svg('text',{fill:selected?'#171b1d':'#f5faff','text-anchor':'middle',y:5,'font-size':selected?15:12,'font-weight':'bold'})
    text.textContent=selected?r.n+'   '+r.value+' mm':r.n[0]
    let tag=svg('g',{}),w=selected?124:20
    tag.append(svg('rect',{x:-w/2,y:selected?-13:-10,width:w,height:selected?26:20,rx:4,fill:selected?color:'#121a21'}),text)
    g.append(tag)
    if(!selected)lines.prepend(g);else lines.append(g)
    segs.push({g,l,dots,r,tag,selected})
   }
 }
 function draw(){
   if(!stage.isConnected)return
   let w=stage.clientWidth,h=stage.clientHeight
   let pos=p=>p?[p[0]*w,p[1]*h]:null
   function move(o,x,y){o.setAttribute('transform','translate('+x+','+y+')')}
   if(page.dim){
    for(let {g,l,dots,r,tag,selected} of segs){
     const [a,b]=r.pts.map(p=>pos(v.projectXYZ(p)))
     if(!a||!b){g.style.display='none';continue}
     g.style.display=''
     for(let [j,z] of [a,b].entries()){l.setAttribute('x'+(j+1),z[0]);l.setAttribute('y'+(j+1),z[1]);move(dots[j],...z)}
     const gap=Math.hypot(a[0]-b[0],a[1]-b[1])
     tag.style.display=!selected&&(page.ref!==4583||near&&w<500&&r.n.charCodeAt(0)%2===0)?'none':''
     let x=(a[0]+b[0])/2,y=(a[1]+b[1])/2
     if(selected&&gap<145)y-=21
     if(!selected&&near)y+=r.n.charCodeAt(0)%2?12:-12
     else if(!selected&&gap<47)x=a[0]-16
     move(tag,selected?Math.max(66,Math.min(w-66,x)):x,y)
    }
    return
   }
   const used=[]
   let order=pins.map((p,i)=>i);if(row>=0&&pins.length)order.unshift(...order.splice(row,1))
   for(let i of order){
    let b=pins[i],r=page.rows[i],id=r.id,p=pos(fixed[id]?v.projectXYZ(fixed[id]):v.projectBL(id))
    b.hidden=true;b.leader.style.display=b.origin.style.display='none'
    if(!p)continue
    const [x,y]=p
    if(x<1||x>w-1||y<0||y>h-2)continue
    let width=page.plain?Math.min(119,w*.25):27
    let a=x,c=y,placed=false
    const special=page.flow&&['turbo','throttle','actuator','wastegate'].includes(id)
    for(let j=0;j<115;j++){
     let angle=(j%12)*Math.PI/6+(i%4)*Math.PI/2,dist=(Math.floor(j/12)+(special?1:0))*25
     a=Math.max(width/2+2,Math.min(w-width/2-2,x+dist*Math.cos(angle)))
     c=Math.max(24,Math.min(h-64,y+dist*Math.sin(angle)))
     if(page.plain)a=x<w/2?width/2+8:w-width/2-8
     if(used.some(([u,v])=>Math.abs(u-a)<width+3&&Math.abs(v-c)<(page.plain?44:28)))continue
     placed=true;break
    }
    if(!placed)continue
    if(Math.hypot(a-x,c-y)>15){
     b.leader.style.display=b.origin.style.display=''
     for(let [key,value] of Object.entries({x1:x,x2:a,y1:y,y2:c}))b.leader.setAttribute(key,value)
     b.origin.setAttribute('cx',x);b.origin.setAttribute('cy',y)
    }
    b.hidden=false;b.style.left=a+'px';b.style.top=c+'px';used.push([a,c])
   }
 }
 if(kind==='engine'&&goTo?.page!==undefined)section(kind,goTo.page,goTo.id)
 else section(kind,0,goTo)
 return {draw,pick(id){
   if(!id)return
   let i=page.rows.findIndex(r=>r.ids?.includes(id))
   if(i>=0){choose(i,true);return}
   if(eu.some(e=>e.ids.includes(id)))section('body',0,id)
   else if(circuits[id]&&control[id])section('electric',0,id)
   else {let k=plates.engine.findIndex(p=>p.rows.some(r=>r.ids.includes(id)));if(k>=0)section('engine',k,id)}
 },end(){stage.remove();delete document.body.dataset.book;v.modeBL(null);v.stripBody(false)}}
}

