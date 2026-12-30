// BL drawing positions missing at v0.3.5. A geometry link does not verify
// the vehicle's options, material, size, installed path or fit.
import {part,parts} from './kit.js'
import {mazda} from './bodybook.js'
import targets from './esi-targets.json'

export const callouts={}
function record(ref,ids,group){
 const target=targets[ref]
 if(!target||!ids.length)throw Error('Unknown or empty BL callout '+ref)
 const [article,title,digest]=target,[fig,n]=ref.split(':')
 const url=mazda+'esicont/srvc/html/'+article+'.html'
 const slot=callouts[ref]??={article,digest,group,ids:[]}
 if(slot.group!==group)throw Error('Ambiguous assembly in '+ref)
 for(const id of ids){
  const p=parts[id]
  if(!p||p.vehicle)throw Error('Unknown BL part '+id+' for '+ref)
  if(slot.ids.includes(id))continue
  slot.ids.push(id)
  ;(p.esi??=[]).push({title,fig,n:Number(n),group,url})
  p.doc??=url
  p.search=[p.search||'',title,article,fig].join(' ')
 }
}
export function item(id,name,desc,file,refs){
 if(parts[id]&&!parts[id].serviceDetail)throw Error('Duplicate part id '+id)
 const object=part(id,name,desc,file,{serviceDetail:true})
 for(const ref of [refs].flat())record(ref,[id],false)
 return object
}
export const assembly=(ref,ids)=>record(ref,ids,true)
export const existing=(ref,ids)=>record(ref,ids,false)
