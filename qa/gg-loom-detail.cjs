// Static connector and routing regressions for the 2006 US L3-TC drawings.
// The full mesh component walk is in gen1-manual.cjs. Here require an actual
// intersection local to every seat and test populated and empty cavities.
'use strict'
const assert=require('node:assert/strict')
const {mesh,part,T,tree,crossing,models,parts}=require('./gg-probe.cjs')
const I=new T.Matrix4(),witness=new T.Line3()
function touches(a,b,seat){
 const at=seat&&new T.Vector3(...seat)
 return mesh(a).some(({geometry:g})=>mesh(b).some(({geometry:h})=>
  tree(g).bvhcast(tree(h),I,{intersectsTriangles:(s,t)=>
   crossing(s,t,null,witness)&&(!at||witness.start.distanceTo(at)<.15)})))
}
const routes={
 neutralLead:['0140-328','engineFeed','neutral'],
 wgLead:['0140-334','engineFeed','wgSolenoid'],
 preSensorLead:['0140-308','engineFeed','preSensor'],
 postSensorLead:['0140-309','preSensorLead','postSensor'],
 alternatorControl:['0117-01','preSensorLead','alternator'],
 alternatorOutput:['0117-01','alternator','relay'],
 starterSupply:['0119-101','battery','starter'],
 starterControl:['0119-101','relay','starter'],
 resistorLead:['0114-205','relay','pumpResistor']
}
for(const [key,[id,...ends]] of Object.entries(routes)){
 const p=part(key)
 assert.equal(p.connector,id,key)
 assert.deepEqual(p.connects,ends,key)
 assert.equal(p.ends.length,2,key)
 ends.forEach((k,i)=>assert(touches(key,k,p.ends[i]),key+' misses '+k+' near '+p.ends[i]))
 assert(!parts['bk_'+key]?.loomDetail,key+' leaked into BK')
}
for(const [a,b] of [['starterControl','starterSupply'],['alternatorOutput','cvFR'],['alternatorOutput','belt'],
 ['starterControl','airbox'],['starterSupply','suction'],['wgLead','brakePipe2'],['preSensorLead','dump'],
 ['postSensorLead','catalyst'],['alternatorControl','alternatorOutput']])assert(!touches(a,b),a+' crosses '+b)

// Independently probe terminal metal at each position. Station data is in
// the model's coordinates. A graphic contact is no proof of continuity.
let live=0,empty=0
function plug(k,[x,y,z],direction,rows,housing){
 const actual=housing===undefined?part(k).cavityRows:part(k).housings[housing]
 assert.deepEqual(actual,rows,k)
 const metal=mesh(k).find(m=>m.material.color.getHex()===0xae8b59).geometry.attributes.position
 rows.forEach((row,j)=>row.forEach((code,i)=>{
  const X=x+direction*(i-(row.length-1)/2)*.053,Y=y+((rows.length-1)/2-j)*.052
  let found=false
  for(let n=0;n<metal.count;n++){
   const d=direction*(z-metal.getZ(n))
   if(d>.095&&d<.162&&Math.hypot(X-metal.getX(n),Y-metal.getY(n))<.017){found=true;break}
  }
  assert.equal(found,!!code,k+' row '+j+' cell '+i)
  if(code)live++
  else empty++
 }))
}
plug('neutralLead',[3.848,4.737,-.983],1,[['B/W','L/R']])
plug('wgLead',[1.081,6.15,-2.171],1,[['L/Y','G/B']])
plug('preSensorLead',[-3.08,5.393,-2.165],1,[['R','B'],[null,'W']],0)
plug('preSensorLead',[-2.91,5.393,-2.165],1,[['G','BR'],['W/B','W']],1)
plug('postSensorLead',[-2.639,2.756,-4.07],-1,[['G/B','W'],['W/G','BR']])
plug('alternatorControl',[-3.595,5.027,-.545],1,[[null,'G','Y/R']])
plug('starterControl',[2.284,3.241,3.328],-1,[['R/Y']])
plug('resistorLead',[6.352,5.941,4.597],1,[['W/R','W/G']])
assert.deepEqual(part('alternatorOutput').conductors,['B/W','B/W'])
assert.deepEqual(part('starterSupply').conductors,['B/R'])

// D6U114ZWC001 items 5, 6 and 7 and the F-01 arrow in 00F-1.
const relays={pumpSpeedRelay:'0114-202',pumpRelay:'0114-201',starterRelay:'0119-102',mainRelay:'0140-335'}
const centre=k=>new T.Box3().setFromObject(models.body.getObjectByName('gg_'+k)).getCenter(new T.Vector3())
for(const [k,id] of Object.entries(relays)){
 assert.equal(part(k).connector,id)
 assert(touches(k,'relay'),k+' unseated')
 assert(!touches(k,'relayLid'),k+' fouls lid')
 assert(!touches(k,'fuseArray'),k+' fouls fuses')
}
assert(centre('pumpSpeedRelay').z<centre('pumpRelay').z)
assert(centre('pumpRelay').z<centre('starterRelay').z)
assert(centre('pumpResistor').z>centre('relay').z)
assert(touches('pumpResistor','aprons'))
assert(touches('relayLid','relay'))
assert(touches('fuseArray','relay'))
assert.deepEqual(part('fuseArray').cavities,Array.from({length:40},(_,i)=>i+1))
assert.equal(part('fuseArray').mainLink,13)
assert.equal(part('fuseArray').pumpFuse,10)
console.log('GG loom',Object.keys(routes).length*2,'seat contacts,',live,'populated and',empty,'vacant cavities, four relay seats. Electrical continuity and installed clearances remain open.')
