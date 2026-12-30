// 2006 Mazdaspeed6. Check both local seats AND the full intersection set.
// An end touching the correct fitting cannot excuse a second contact halfway
// along the hose. Limits here describe inspection regions, not tolerances.
'use strict'
const assert=require('node:assert/strict')
const {mesh,part,T,tree,crossing}=require('./gg-probe.cjs')
const identity=new T.Matrix4(),line=new T.Line3()
const routes={
 turboFeed:['block','snail'],turboReturn:['snail','block'],
 transferTurbo:['snail','transferCooler'],egrWater:['snail','egr'],
 fuelSupply:['pumpModule','pumpHP'],saddlePickup:['subSender','pumpModule'],
 fillJoint:['tank','fillPipe'],evapVent:['tank','fillPipe'],
 filterPipe:['evapPump','evapFilter'],vapourPipe:['vapourValve','canister'],
 purgePipe:['canister','purgeValve'],purgeHose:['purgeValve','manifold'],
 levelLink:['pumpModule','subSender'],mainLevel:['pumpModule','bcm'],
 subLevel:['subSender','bcm'],pumpFeed:['pumpModule','frontRear'],pumpOutput:['frontRear','pumpRelay'],pumpGround13:['pumpGround','pumpEarth13'],pumpGround:['pumpModule','pumpEarth']
}
const hit=(a,b,visit)=>{
 let n=0
 for(const g of mesh(a))for(const h of mesh(b)){
  tree(g.geometry).bvhcast(tree(h.geometry),identity,{intersectsTriangles:(s,t)=>{
   if(crossing(s,t,null,line)){n++;visit?.(line.start);visit?.(line.end)}
   return false
  }})
 }
 return n
}
for(const [k,ends] of Object.entries(routes)){
 const p=part(k)
 assert.deepEqual(p.connects,ends,k)
 for(const [i,end] of ends.entries()){
  const near=new T.Vector3(...p.ends[i])
  let lo=Infinity,hi=0
  // The oil line also has a separate locating tab against the block.
  const bracket=k==='turboFeed'&&end==='block'?new T.Vector3(-.75,4.978,-.297):null
  let tab=false
  const count=hit(k,end,pt=>{
   if(bracket&&bracket.distanceTo(pt)<.093){tab=true;return}
   const d=pt.distanceTo(near)*100
   lo=Math.min(lo,d);hi=Math.max(hi,d)
  })
  if(bracket)assert(tab,'Oil pipe locating tab misses block')
  const radius=k==='fillJoint'?26:k==='evapVent'&&i===1?25:k==='turboReturn'?24:16
  assert(count && lo<radius && hi<radius,k+' / '+end+' intersection range '+lo.toFixed(2)+'..'+hi.toFixed(2)+' mm')
 }
}
// Connector face in 0114-2. The secondary plug has two unpopulated cells.
function contacts(key,host,off){
 const pts=mesh(host).filter(m=>m.material.color.getHex()===0xb56d43)
 const live=new Set()
 for(const m of pts){
  const p=m.geometry.attributes.position
  for(let i=0;i<p.count;i++)live.add([Math.sign(p.getX(i)-off[0]),Math.sign(p.getZ(i)-off[1])].join('/'))
 }
 const terminals=key.map(([k,j])=>part(k).ends[j])
 for(const [i,[x,,z]] of terminals.entries()){
  const cell=(i%2?1:-1)+'/'+(i>=2?1:-1)
  assert.equal([Math.sign(x-off[0]),Math.sign(z-off[1])].join('/'),cell)
  assert(live.has(cell),host+' unpopulated cell '+cell)
  const copper=pts[0].geometry,seat=new T.Vector3(...terminals[i])
  const lead=key[i][0]
  assert(mesh(lead).some(({geometry:g})=>tree(g).bvhcast(tree(copper),identity,{
   intersectsTriangles:(s,t)=>crossing(s,t,null,line)&&line.start.distanceTo(seat)<.039
  })),lead+' misses its own terminal')
 }
 assert.equal(live.size,key.length,host+' terminal count')
}
contacts([['mainLevel',0],['levelLink',0],['pumpGround',0],['pumpFeed',0]],'pumpModule',[3.2375,-19.981])
contacts([['levelLink',1],['subLevel',0]],'subSender',[-3.989,-20.091])
assert(part('subLevel').ends[1][1]>part('mainLevel').ends[1][1])
assert(part('turboFeed').ends[1][1]>5.052 && part('turboReturn').ends[0][1]<5.052)
assert.equal(new Set(['turboFeed','turboReturn','transferTurbo','egrWater'].map(k=>
 part(k).ends[part(k).connects.indexOf('snail')].join('/'))).size,4)
const strapHits=new Set()
hit('straps','tank',p=>strapHits.add(Math.sign(p.x)))
assert.equal(strapHits.size,2,'Both straps must contact the tank')
const clear={
 turboFeed:['egrWater','transferTurbo','hotManifold','turboReturn'],
 turboReturn:['egrWater','transferTurbo','rack'],transferTurbo:['rack'],
 saddlePickup:['tank','prop'],fillJoint:['tyreRL','evapVent','rails','clutchBranch'],
 fillPipe:['tyreRL','springRL','floor','seatPartition','MPS'],
 evapVent:['purgePipe','seatPartition','brakeLineRL'],filterPipe:['brakeLineRL','fillPipe'],
 canister:['memberR','clutchBranch','tempBranch'],purgePipe:['neutralLead','brakeLineRR','fuelSupply'],
 fuelSupply:['floor','tank','pumpCap'],serviceCover:['seatCushion','mainLevel','subLevel','pumpFeed'],
 mainLevel:['pumpFeed','subLevel','tempBranch'],subLevel:['pumpFeed','pumpGround'],pumpFeed:['clutchBranch']
}
for(const [a,others] of Object.entries(clear))for(const b of others)assert(!hit(a,b),a+' crosses '+b)
console.log('GG turbo, fuel and EVAP ·',Object.keys(routes).length*2,'local seats, six terminal cells and',Object.values(clear).flat().length,'excluded contacts')

// 0114-2 / 00C-2 / 00G-c / 0912-1, US L3 with TC Sport Sedan.
// Verify the visible insulation and tracer as well as metadata. Follow
// each coloured sweep through its two own end contacts, with no
// incidental contact accepted between neighbouring wires.
const wires={
 mainLevel:['Y/G','0114-203','0940-01 2B'],
 subLevel:['R/Y','0114-204','0940-01 2A'],
 levelLink:['V/W','0114-203','0114-204'],
 pumpGround:['B','0114-203','12'],pumpGround13:['B','B splice','13'],
 pumpFeed:['G/R','0114-203','C-06 R'],pumpOutput:['G/R','C-06 F','0114-201'],
 screenSupply:['B/Y','C-06 F','0912-101'],screenFeed:['B/Y','C-06 R','0912-102'],
 screenGround:['B','0912-102','24']
}
const palette={B:0x202126,V:0x8561a8,W:0xe6e1d8,G:0x348859,R:0xb32b31,Y:0xe4b428}
const metal={glassRear:0xb56d43,frontRear:0xbab5a8,pumpRelay:0xae8b59,screenRelay:0xae8b59,
 bcm:0xb56d43,pumpEarth:0xbab5a8,pumpEarth13:0xbab5a8,screenEarth:0xb56d43,
 pumpModule:0xb56d43,subSender:0xb56d43,pumpGround:palette.B}
const byColour=(key,colour)=>mesh(key).find(o=>o.material.color.getHex()===colour)?.geometry
for(const [k,ends] of Object.entries({screenSupply:['frontRear','screenRelay'],screenFeed:['frontRear','glassRear'],screenGround:['glassRear','screenEarth']}))assert.deepEqual(part(k).connects,ends)
for(const [key,[code,...pins]] of Object.entries(wires)){
 const p=part(key)
 assert.deepEqual(p.conductors,[code])
 assert.deepEqual(p.pinLinks,pins)
 const [base,stripe]=code.split('/')
 const insulation=byColour(key,palette[base])
 assert(insulation,key+' missing insulation')
 if(stripe){
  const trace=byColour(key,palette[stripe])
  assert(trace&&tree(insulation).bvhcast(tree(trace),identity,{intersectsTriangles:(s,t)=>crossing(s,t)}),key+' floating tracer')
 }
 for(const [i,k] of p.connects.entries()){
  const contact=byColour(k,metal[k]),seat=new T.Vector3(...p.ends[i])
  assert(contact&&tree(insulation).bvhcast(tree(contact),identity,{intersectsTriangles:(s,t)=>
   crossing(s,t,null,line)&&line.start.distanceTo(seat)<.10}),key+' misses metal on '+k)
 }
 for(const other of Object.keys(wires))if(key<other&&!(key==='pumpGround'&&other==='pumpGround13'))
  assert(!hit(key,other),key+' / '+other+' unintended wire intersection')
}
for(const [k,n] of [['pumpEarth',12],['pumpEarth13',13],['screenEarth',24]]){
 assert.equal(part(k).ground,n)
 assert(hit(k,n===24?'seatPartition':'floor'))
}
assert(!hit('pumpEarth','pumpEarth13'))
assert(!hit('screenRelay','fuseArray')&&!hit('screenRelay','relayLid'))
for(const key of ['screenSupply','pumpOutput'])assert(!hit(key,'relay')&&!hit(key,'bcm'),key+' interferes with housing')
for(const [s,p] of [['screenSupply','pumpOutput'],['screenFeed','pumpFeed']]){
 const slot=k=>part(k).ends[part(k).connects.indexOf('frontRear')]
 assert(slot(s)[1]>slot(p)[1],s+' B/Y must be above G/R')
}
assert(part('screenFeed').ends[1][0]>0 && part('screenGround').ends[0][0]<0)
console.log('GG rear harness · 10 conductor paths, 20 local contacts, black return split, two C-06 channels and grounds 12, 13 and 24')
// The rear glass is drawn in two halves. Neither collection strip
// should miss any of the filament ends after a roof profile change.
const glass=byColour('glassRear',0x51535a),bars=byColour('glassRear',0xb56d43)
const contactsAtGlass=new Set()
tree(glass).bvhcast(tree(bars),identity,{intersectsTriangles:(s,t,i)=>{
 if(crossing(s,t,null,line))contactsAtGlass.add(Math.floor(tree(glass).resolveTriangleIndex(i)/(30*7*2)))
 return false
}})
assert.equal(contactsAtGlass.size,24,'An illustrative filament misses its collector')
console.log('GG rear screen · 24 collector contacts across 12 illustrative filament rows')
