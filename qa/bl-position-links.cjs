// Offline coverage of the 124 BL ESI links. Resolve each fragment with
// the actual service-view code, including the two generator sections and
// every left/right or multiple-host selection. No WebGL or archive needed.
'use strict'
const assert=require('node:assert/strict')
const path=require('node:path')
const {execFileSync}=require('node:child_process')
const {buildSync}=require('esbuild')
const {callouts,models,parts}=require('../check.cjs')
const targets=require('../src/bl/esi-targets.json')
const library={}
Function('module',buildSync({entryPoints:['src/bl/service-view.js'],platform:'node',bundle:true,
  format:'cjs',write:false}).outputFiles[0].text)(library)
const {assemblyFor}=library.exports
const rows=JSON.parse(execFileSync('python3',['-c',
  'import csv,json,sys; print(json.dumps(list(csv.DictReader(open(sys.argv[1], encoding="utf-8")))))',
  path.join(__dirname,'bl-positions-036.csv')],{encoding:'utf8'}))
const review={}
Function('module',buildSync({entryPoints:['src/mps/workshop-review.js'],platform:'node',bundle:true,
  format:'cjs',write:false}).outputFiles[0].text)(review)
const {assemblyTargets,reviewData}=review.exports
const registers=JSON.parse(execFileSync('python3',[path.join(__dirname,'registers.py'),'--bundle'],{encoding:'utf8',maxBuffer:4*1024*1024}))
const {linkBLDrawings}=review.exports
// Merge overlaps once even when the same drawing is already present
// in the illustrated index. Check both the article and the position.
const prefix=require('../check.cjs').mazda
linkBLDrawings(parts,registers.drawings,prefix)
linkBLDrawings(parts,registers.drawings,prefix)
for(const [article,fig,n,,,,status,ids] of registers.drawings)for(const id of ids){
 const refs=parts[id].esi.filter(r=>r.fig===fig&&r.n===Number(n)&&r.url===prefix+'esicont/srvc/html/'+article+'.html')
 assert.equal(refs.length,1,id+' '+fig+'/'+n)
 assert.equal(refs[0].group,status==='group',id+' '+fig+'/'+n)
}
for(const [lamp,lead] of [['lightL','wire_sys27'],['lightR','wire_sys19']]){
 assert(parts[lamp].doc.endsWith('/id091800800700.html')&&parts[lamp].does)
 assert.deepEqual(assemblyFor(lamp,parts).ids,[lamp,lead,'fusebox'])
}
for(const [lamp,lead] of [['tailL','wire_sys29'],['tailR','wire_sys21']]){
 const {ids,look,fit}=assemblyFor(lamp,parts)
 assert(parts[lamp].doc.endsWith('/id091800801000.html')&&parts[lamp].does)
 assert.deepEqual(fit,[lamp])
 assert(look[2]<0&&Math.sign(look[0])===(lamp==='tailL'?1:-1))
 for(const id of [lead,'wire_sysReverse'+lamp.at(-1),'wire_sysReGround'+lamp.at(-1),'gndG16'])assert(ids.includes(id),id)
}
const cards=reviewData({...registers,parts,mazda:'https://example.invalid/'}).fig
const actions=new Map(cards.filter(r=>r.added).map(r=>[r.drawingKey,assemblyTargets(r)]))
assert.equal(actions.size,124)
const visited=new Set()
let links=0
for(const row of rows){
 const key=row.figure+':'+row.number
 assert(!visited.has(key),key+' duplicated')
 visited.add(key)
 const entry=callouts[key]
 assert(entry&&targets[key],key+' unknown drawing position')
 assert(!row.check.includes('No surface hit')&&!row.check.includes('Excluded from stock scan'),key+' missing its own check')
 if(entry.ids.some(id=>parts[id].alternative))assert.match(row.check,/Optional fit check/,key+' no variant test')
 assert.equal(row.article,entry.article,key)
 assert.equal(row.legend_digest,entry.digest,key)
 assert.equal(row.link_type,entry.group?'group':'direct',key)
 assert.deepEqual(row.groups.split('+'),entry.ids,key)
 const fragments=[row.viewer_fragment,...row.other_viewer_fragments.split(' ').filter(Boolean)]
 assert.deepEqual(actions.get(key)?.map(id=>'#assembly-'+id),fragments,key+' missing assembly action in the review panel')
 assert.equal(new Set(fragments).size,fragments.length,key+' repeated link')
 const visible=new Set(),selected=[]
 for(const hash of fragments){
  const match=/^#assembly-([A-Za-z0-9_]+)$/.exec(hash)
  assert(match,key+' invalid inspection URL '+hash)
  const id=match[1]
  assert(parts[id]&&!parts[id].vehicle,key+' invalid BL part '+id)
  const shot=assemblyFor(id,parts)
  assert(shot?.ids.includes(id),key+' unresolved inspection '+hash)
  for(const part of shot.ids){
   const obj=models[parts[part].file].getObjectByName(part)
   assert(obj?.children.some(m=>m.geometry.index?.count>=3),key+' no indexed geometry for '+part)
   visible.add(part)
  }
  selected.push(id)
  links++
 }
 // Presence in a view of a neighbouring part is insufficient for a direct
 // link. The user's requested host must itself be the selection.
 for(const id of entry.ids)assert(visible.has(id),key+' missing '+id+' from the listed views')
 if(entry.group){
  // Source 1 encloses 3–6. Source 2 encloses 7–11. Select each
  // subassembly from its exposed face, never the complete generator.
  const [anchor,first,last]={
   'am3uuw00006094:1':['genBLRotor',3,6],
   'am3uuw00006094:2':['genBLStator',7,11]
  }[key]
  assert.deepEqual(selected,[anchor],key+' wrong generator half')
  const members=new Set()
  // The pulley at #3 predates the 124 additions. Take it and all
  // eight individual internal components from the full ESI register.
  for(let n=first;n<=last;n++){
   const pos=cards.find(r=>r.drawingKey===row.figure+':'+n)
   assert.equal(pos?.status,'direct',row.figure+' missing position '+n)
   for(const part of pos.ids)members.add(part)
  }
  assert.deepEqual(visible,members,key+' wrong components for generator half')
  assert.deepEqual(new Set(entry.ids),members,key+' incorrect legend grouping')
  assert(assemblyFor(anchor,parts).look[0]*(first===3?1:-1)>0,key+' wrong open face')
 }else assert.deepEqual(selected,entry.ids,key+' incorrect selection')
}
assert.equal(visited.size,124)
assert.equal(links,130)
assert.equal([...actions.values()].filter(ids=>ids.length>1).length,4)
assert.deepEqual([...visited].sort(),Object.keys(targets).sort())
console.log('BL · '+visited.size+' source positions, '+links+' inspection links checked against indexed assembly members')
