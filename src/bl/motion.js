import {timing,timingView,crankParts,valvetrain,groups,stroke,sparkParts,internals} from './mechanism.js'
import {parts} from './kit.js'
const $=id=>document.getElementById(id)
export function motionUI({get,set,closePart}){
 let raf=0,last=0,a=0,key,n=0
 const rotate=()=>{
  get().moveCrank(stroke(a*Math.PI/180))
  $('mechAngle').textContent=Math.round(a)+'°';$('angleMotor').value=String(Math.round(a))
 }
 const tick=now=>{
  a=(a+Math.min(65,now-last)*.072)%360;last=now;rotate()
  raf=requestAnimationFrame(tick)
 }
 function stop(){cancelAnimationFrame(raf);raf=0;$('playMotor').textContent='Run'}
 $('playMotor').onclick=()=>{if(raf)stop();else{last=performance.now();raf=requestAnimationFrame(tick);$('playMotor').textContent='Pause'}}
 $('angleMotor').oninput=e=>{stop();a=Number(e.target.value);rotate()}
 $('angleMotor').onkeydown=e=>e.stopPropagation()
 $('mechReturn').onclick=()=>set('motor')
 function show(k){
  stop();closePart(true);key=k
  const unit=groups[n],one=[...unit.top,...unit.rod],p=sparkParts[n]
  const no=' No. '+(n+1)
  const tabs=[
   ['all','Assembly','MZR 2.3 DISI Turbo','Block and head hidden. Only the crank and piston assemblies move. Piston profiles and valve positions are illustrative.',internals,[.48,.22,1],true],
   ['motor','Pistons','Pistons and rods','A13 · 87.5 mm bore · 94 mm stroke · 150.70 mm rod. Drag the slider or press «Run».',crankParts,[.37,.24,1],true],
   ['piston','One piston','Piston and rod'+no,'Rings, wrist pin, rod, cap and bolts. The piston profile is illustrative.',one,[1,.28,.56]],
   ['shaft','Crankshaft','Crankshaft','Crank radius 47 mm. Counterweight positions are approximate.',['crankshaft'],[.57,.43,1],true],
   ['drive','Timing','Timing drive · 01-10','Two chains, guides, tensioners and sprockets. Static view. Timing marks are omitted.',timingView,[-1,.121,.245]],
   ['cam','Valves','DOHC · 16 valves','Two camshafts and four valves per cylinder. Illustrative, valve timing is not simulated.',valvetrain,[.48,.3,1]],
   ['spark','Spark plug','NGK SILTR6A7G'+no,'Mazda 01-18 · 0.60–0.70 mm for a new plug. Model gap 0.65 mm. Electrode shapes are approximate.',[p],[.43,-.24,1]],
   ['coil','With coil','Ignition coil and plug'+no,'The coil sits over the plug beneath the top-mount intercooler.',[p,'coil'+(n+1)],[.44,-.16,1]]
  ]
  const [,,title,detail,ids,look,move]=tabs.find(t=>t[0]===k)
  $('mechTabs').replaceChildren(...tabs.map(([id,label])=>{const b=document.createElement('button');b.textContent=label;b.setAttribute('aria-pressed',String(id===key));b.onclick=()=>show(id);return b}))
  $('mechTitle').textContent=title;$('mechText').textContent=detail;$('motion').hidden=!move
  $('mechanics').hidden=false
  a=0;get().moveCrank([]);get().modeBL(ids,ids,look,k==='spark'?.63:k==='coil'?.55:.695,null,true)
  if(move){a=42;rotate()}
 }
 return {start(id='all'){
   n=groups.findIndex((g,i)=>[...g.top,...g.rod,sparkParts[i]].includes(id));n=Math.max(0,n)
   show(id==='drive'||timing.includes(id)&&id!=='headGasket'&&id!=='rearSeal'?'drive':id==='crankshaft'?'shaft':id==='cam'||valvetrain.includes(id)?'cam':sparkParts.includes(id)?'spark':parts[id]?.mechanism?'piston':'all')
  },off(){stop();get().moveCrank([]);$('mechanics').hidden=true}}
}
