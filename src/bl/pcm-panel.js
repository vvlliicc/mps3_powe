import {pcmFace,pcmVariant,pcmWarning,paintCodes,mapColor} from './ewd.js'
import {terminals} from './contacts.js'
import {pdf} from './bodybook.js'

// The harness-side diagram stays upright as the 3D camera rotates.
// Shared numbers can lead to more than one branch in the wiring view.
const positions=Object.keys(pcmFace)
export function pcmPanel(el,circuits,reference,trace){
 const grid=el('div',{className:'pcmMatrix'})
 const details=el('div',{className:'pcmSelection'})
 details.setAttribute('aria-live','polite')
 const section=el('div',{className:'pcmScroll'},grid)
 const selected=['1B','2A']
 const tabs=['0140-701A','0140-701B'].map((name,i)=>el('button',{textContent:name,on:()=>show(i)}))
 function choose(pin){
  const [bank]=pcmFace[pin]
  selected[bank]=pin
  for(const cell of grid.children)cell.setAttribute('aria-pressed',String(cell.dataset.pin===pin))
  const routes=Object.entries(circuits).filter(([,c])=>c.pins?.includes(pin))
  const code=mapColor[pin]
  const legend=pcmWarning(pin)||(!code?'Marked unused in this edition.':code+' · '+paintCodes[code][0]+' at the PCM'+(pin==='2X'?'. Shared shield drain.':''))
  details.replaceChildren(
   el('strong',{textContent:pin+' · '+(terminals[pin]||'Unused')}),
   el('small',{className:pcmVariant(pin)?'pcmCaution':'',textContent:legend}),
   ...routes.map(([id,c])=>el('button',{className:'inspectWater',textContent:(pcmVariant(pin)?'View variant · ':'Trace · ')+c.name,on:()=>trace(id)}))
  )
 }
 function show(bank){
  tabs.forEach((tab,i)=>tab.setAttribute('aria-pressed',String(i===bank)))
  const cells=positions.filter(pin=>pcmFace[pin][0]===bank).map(pin=>{
   const code=mapColor[pin],variant=pcmVariant(pin)
   const title=pin+' · '+(terminals[pin]||'Unused')+(variant?' · variant':'')
   const b=el('button',{title,textContent:pin.slice(1),className:variant?'variant':code?'populated':'empty',on:()=>choose(pin)})
   b.dataset.pin=pin
   b.setAttribute('aria-label',title)
   if(code&&!variant)b.style.setProperty('--lead',paintCodes[code][1])
   return b
  })
  grid.replaceChildren(...cells)
  choose(selected[bank])
  const active=grid.querySelector('[aria-pressed=true]')
  if(active)section.scrollLeft=active.offsetLeft-section.clientWidth/2
 }
 show(0)
 return el('div',{className:'portMap pcmCard'},
  el('strong',{textContent:'PCM · harness side'}),
  el('small',{textContent:'Choose a cavity. A uses prefix 1 and B uses 2. Amber marks a variant. Check the vehicle before tracing.'}),
  el('div',{className:'pcmTabs'},...tabs),section,details,reference(pdf(157),'Mazda EWD · 0140-7i'))
}
