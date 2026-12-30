// Diagram colours only. Stock materials remain on the assembled car and in GLB.
const lines={FL:['Front left',0x41e4c0],FR:['Front right',0xffc344],RL:['Rear left',0x61b8ff],RR:['Rear right',0xff767d]}
const corners=Object.keys(lines)
export function brakeColour(id){
 const m=/^(?:(?:gg|bk)_brakeLine|brake(?:Hose|Pipe))([FR][LR])$/.exec(id)
 return m&&lines[m[1]][1]
}

export function brakeScene(car,corner='',focus='route'){
 const bl=car==='bl',prefix=bl?'':car+'_'
 const block=bl?'abs':prefix+'dsc'
 const feeds=bl?['bmc','masterPrimary','masterSecondary']:['servo','master','brakePipe1','brakePipe2'].map(k=>prefix+k)
 const wheel=k=>[prefix+(bl?'brake':'disc')+k,prefix+'caliper'+k,prefix+'hub'+k]
 const pipe=k=>bl?['brakePipe'+k,'brakeClip'+k,'brakeHose'+k]:[prefix+'brakeLine'+k]
 const run=k=>[...pipe(k),...wheel(k)]
 const full=[block,...feeds,...corners.flatMap(run)]
 const context=[bl?'panRails':prefix+'rails',...corners.map(k=>prefix+'tyre'+k)]
 const trace=corner?[block,...run(corner)]:full
 const ids=full.concat(context)
 if(focus==='dsc')return {ids:full,trace,fit:[block],look:car==='gg'?[.45,1,.61]:[.4,.9,1],margin:.48,inspect:block}
 if(focus==='wheel'&&corner){
  const side=corner[1]==='L'?-1:1
  const lead=corner[0]==='F'||car==='gg'
  const parts=run(corner)
  return {ids:bl?parts.concat('arm'+corner,'strut'+corner):parts,trace:bl?parts.concat('arm'+corner):parts,fit:wheel(corner),look:[side,.42,lead?.49:-.49],margin:.64,inspect:wheel(corner)[1]}
 }
 const front=corner.startsWith('F')
 return {ids,trace,fit:trace,look:front?[.35,1,.82]:[1,1.36,.46],margin:corner?.62:.68,inspect:corner?pipe(corner)[0]:block}
}

export function brakeUI({get,openPart,closePart}){
 const by=id=>document.getElementById(id)
 const panel=by('brakeView'),rail=by('brakeLines'),zoom=by('brakeZoom')
 let car='',corner='',focus='route'
 function render(){
  const {ids,fit,look,margin,trace,inspect}=brakeScene(car,corner,focus)
  for(const b of rail.children)b.setAttribute('aria-pressed',String(b.dataset.corner===corner))
  for(const b of zoom.children)b.setAttribute('aria-pressed',String(b.dataset.focus===focus))
  by('atWheel').disabled=!corner
  by('brakeNote').textContent=(corner?'DSC → '+lines[corner][0].toLowerCase()+' caliper':'Four wheel circuits')+' · Estimated paths'
  const info=by('brakeInspect')
  info.textContent=focus==='wheel'?'Inspect caliper':focus==='dsc'||!corner?'Inspect DSC':'Inspect pipe'
  info.onclick=()=>openPart(inspect)
  get().modeBL(ids,fit,look,margin,trace,true)
 }
 for(const key of ['',...corners]){
  const b=document.createElement('button')
  b.type='button';b.dataset.corner=key
  b.textContent=key?lines[key][0]:'All'
  if(key)b.style.setProperty('--line','#'+lines[key][1].toString(16))
  b.onclick=()=>{
   closePart(true)
   corner=key
   if(!corner)focus='route'
   render()
  }
  rail.append(b)
 }
 for(const b of zoom.children)b.onclick=()=>{
  closePart(true)
  focus=b.dataset.focus
  render()
 }
 return {
  start(code){car=code;corner='';focus='route';panel.hidden=false;render()},
  stop(){panel.hidden=true}
 }
}
