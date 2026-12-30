const es=require('esbuild'),path=require('path'),assert=require('node:assert/strict')
const src=es.buildSync({bundle:true,charset:'utf8',alias:{three:path.resolve('src/lib/three.module.min.js')},write:false,logLevel:'warning',entryPoints:['src/bl/exportData.js'],platform:'node',format:'cjs'}).outputFiles[0].text
const output={};Function('module',src)(output)
const {parts,models,circuits,eu,datum,bareIds,plates,doc,control,mapColor,terminals}=output.exports
let rows=0,mm=0,points=0
for(let key of Object.keys(parts)){
 const p=parts[key],node=models[p.file].getObjectByName(key)
 assert(node?.children.length,'Missing mesh '+key)
 for(let mesh of node.children){
  const geo=mesh.geometry
  assert(geo.attributes.position.array.every(Number.isFinite),key+' position')
  assert(geo.attributes.normal.array.every(Number.isFinite),key+' normal')
  assert(geo.index.array.every(q=>q<geo.attributes.position.count),key+' faces')
 }
}
for(let page of Object.values(plates).flat()){
 for(let id of page.fit.concat(page.ids))assert(parts[id],page.title+' '+id)
 for(let row of page.rows){
  rows++
  if(row.ids)for(let id of row.ids)assert(parts[id],id)
  if(row.pts){
   let [a,b]=row.pts,length=100*Math.hypot(...a.map((x,i)=>x-b[i]))
   if(Math.abs(row.value-length)>.5)throw Error(page.title+' '+row.name+' '+length+' / '+row.value)
   mm++
  }
 }
 if(typeof page.ref==='number')assert(!doc(page.ref).endsWith('undefined'))
}
assert.equal(eu.length,86)
assert.equal(datum.length,12)
assert.equal(datum[11].z,3844)
for(let [i,pt] of datum.entries()){
 assert(Math.abs(pt.pt[1]*100+275-pt.height)<.001)
 if(i)assert(Math.abs((datum[i-1].pt[2]-pt.pt[2])*100-pt.pitch)<.001)
}
assert.equal(plates.engine[0].rows[8].id,'turbo')
assert.equal(plates.engine[0].rows[11].id,'throttle')
assert.equal(plates.engine[2].rows[16].id,'throttle')
assert.equal(plates.engine[2].rows[32].id,'turbo')
assert.equal(plates.engine[3].rows[14].id,'turbo')
for(let [k,c] of Object.entries(circuits))if(c.pins){
 assert.equal(c.pins.length,c.links.length)
 for(let pin of c.pins){
  assert(terminals[pin],pin)
  if(control[k])assert(mapColor[pin],k+' '+pin)
  points++
 }
}
assert.equal(mapColor['2AA'],'LG')
assert.deepEqual(circuits.throttle.pins.filter(x=>x!=='2X').map(p=>mapColor[p]),['V','L','SB','LG','P','BR'])
assert(bareIds.every(id=>parts[id]))
// Ensure a model change can't silently cover the owner's manual landmarks.
const {service,bayFit,bayLayout,T}=output.exports
const {coolingLinks}=output.exports
assert.equal(coolingLinks.length,20)
const seats=new Set()
for(const {id,points,coords,r} of coolingLinks){
 assert.equal(points.length,2)
 const hose=models.base.getObjectByName(id)
 assert.deepEqual(parts[id].ends,points.map(j=>j.part))
 for(const [i,{part,seat,axis}] of points.entries()){
  const host=models[parts[part].file].getObjectByName(part)
  assert.deepEqual(seat,i?coords.at(-1):coords[0])
  const p=new T.Vector3(...seat),n=new T.Vector3(...axis)
  const radial=new T.Vector3().crossVectors(n,new T.Vector3(0,1,0)).normalize()
  if(!radial.lengthSq())radial.set(1,0,0)
  const ray=new T.Raycaster(p.clone().addScaledVector(n,.11*r).addScaledVector(radial,1.65*r),radial.negate(),0,1.56*r)
  for(const node of [hose,host])assert(ray.intersectObject(node,true).length,id+' / '+part+' disconnected joint')
  seats.add(part+seat.join('/'))
 }
}
assert.equal(seats.size,40)
console.log('Service lines:',coolingLinks.length,'seated ends:',seats.size)
const bay=plates.engine.find(page=>page.fig==='8-20')
assert.deepEqual(bay.rows.map(r=>r.id),service.map(r=>r[0]))
assert.equal(bay.rows.length,8)
for(let [i,d] of output.exports.drawings.entries()){
 assert.equal(plates.engine[i].rows.length,d.points.length)
 assert.equal(new Set(d.points.map(p=>p.join(','))).size,d.points.length)
 for(let [x,y] of d.points)assert(x>=0&&y>=0&&x<d.w&&y<d.h)
 assert(d.file.startsWith('data:image/png;base64,'))
}
assert.ok(bay.ids.includes('boxLid')&&!bay.ids.includes('filter')&&!bay.ids.includes('downpipe'))
for (const id of [...bayFit,...bayLayout]) assert.ok(parts[id],id)
const complete=Object.keys(parts).filter(id=>parts[id].file!=='electro'&&!parts[id].study&&!['hood','scoop','filter','downpipe','ref2010'].includes(id))
const meshes=complete.map(id=>models[parts[id].file].getObjectByName(id))
for (const [id,name,x,y,p] of service) {
 assert(x>0&&x<1304&&y>0&&y<552)
 assert(parts[id].manual.endsWith('#page=484'))
 for (const direction of [[0,1,.948],[-p[0]*.042,.99,.94-.042*p[2]]]){
  const d=new T.Vector3(...direction).normalize()
  const origin=new T.Vector3(...p).addScaledVector(d,30)
  const ray=new T.Raycaster(origin,d.negate())
  const hit=ray.intersectObjects(meshes,true)[0]?.object.parent.name
  const lid={coolant:'coolCap',battery:'batteryLid'}
  assert.equal(hit,lid[id]||id,'Check visibility for '+id)
  if(id==='battery'){
    const underneath=ray.intersectObjects(meshes.filter(o=>o.name!=='batteryLid'),true)[0]?.object.parent.name
    assert.equal(underneath,'battery','Battery posts below the removable lid')
  }
 }
}
console.log({servicePoints:service.length,nodes:Object.keys(parts).length,rows,mm,assignments:points,controlled:Object.keys(control).length})
const {checked,catalog,pose,strands,grounds,stroke}=output.exports
assert.equal(checked.length,29)
const items=checked.flatMap(page=>page.items)
assert.equal(items.length,245)
assert.deepEqual(items.filter(r=>r.group).map(r=>r.ids),[['block'],['heaterCore','evaporator']])
for(const page of checked){
 const plate=plates.engine.find(p=>p.fig===page.fig)
 if(plate)assert.deepEqual(plate.rows.map(r=>r.ids),page.items.map(r=>r.ids),page.fig+' visible part links')
 for(const [i,row] of page.items.entries()){
  assert.equal(row.n,i+1)
  assert(row.ids.length)
  for(const id of row.ids)assert(parts[id].esi.some(s=>s.url===page.url&&s.fig===page.fig&&s.n===row.n),id)
 }
}
const skus=new Set()
for(const item of catalog){
 const r=checked.find(p=>p.fig===item.fig).items[item.n-1]
 assert(!r.group&&r.digest===item.digest&&item.ids.length)
 assert.equal(new Set(item.urls.map(u=>new URL(u).hostname)).size,2)
 for(const id of item.ids){
  assert(!skus.has(id)&&r.ids.includes(id)&&parts[id].oem?.code===item.code)
  skus.add(id)
  assert(parts[id].search.includes(item.code.replaceAll('-','')))
 }
}
for(const [id,p] of Object.entries(parts))assert.equal(Boolean(p.oem),skus.has(id),id)
assert.equal(parts.camex.oem,undefined)
assert.equal(parts.camin.oem.code,'L3K9-12-420')
assert.equal(grounds.length,17)
assert.equal(new Set(grounds.map(g=>g.code)).size,grounds.length)
assert.equal(points,100)
assert.equal(Object.keys(terminals).length,92)
let stops=0
for(const circuit of Object.values(circuits))for(const leg of circuit.legs)for(const stop of leg.path){
 const id=typeof stop==='string'?stop:stop.node
 assert(parts[id],id);stops++
}
for(const [id,pts] of Object.entries(strands))assert(pts.length>=2&&pts.every(p=>p.length===3&&p.every(Number.isFinite)),id)
// BL 0117-1 and 0119-2a add two F-04 to B terminal branches.
for(const [key,lead,host] of [['alternator','genBLOutput','genBLRectifier'],['sys2','startBLFeed','starterMotor']]){
 const route=circuits[key].legs.at(-1).path.map(s=>typeof s==='string'?s:s.node)
 assert.deepEqual(route,['battery',lead,host])
 assert.deepEqual(parts[lead].ends,[host,'battery'])
}
assert.equal(stops,373)
assert.deepEqual(circuits.sys11.legs.map(l=>l.path),[['bcm','wire_sys11','washPlug'],['bcm','wire_sysWashB','washPlug']])
assert.deepEqual(parts.wire_sys11.colors,['emW'])
assert.deepEqual(parts.wire_sysWashB.colors,['emO'])
// Mazda 5866-1A-11H, 0918-6a/b and 0740-3. US five-door, manual transaxle.
assert.deepEqual(parts.wire_sysBackupSwitch.ends,['fuseCabin','reversePlug'])
assert.deepEqual(parts.wire_sysReverseBcm.ends,['reversePlug','bcm'])
assert.deepEqual(parts.wire_sysAcF4.colors,['emLG'])
for(const side of ['L','R']){
 assert.deepEqual(parts['wire_sysReverse'+side].ends,['reversePlug','tail'+side])
 assert.deepEqual(parts['wire_sysReverse'+side].colors,['emW','emR'])
 assert.deepEqual(parts['wire_sysReGround'+side].ends,['tail'+side,'gndG16'])
}
for(let i=0;i<4;i++){
 const y=[]
 for(let deg=0;deg<=360;deg++){
  const a=deg*Math.PI/180,p=pose(i,a)
  assert(Math.abs(Math.hypot(p.z-.83,p.py-p.y)-1.507)<1e-8)
  assert(Math.abs(p.py-pose(3-i,a).py)<1e-8)
  y.push(p.py)
  if(!i)for(const [id,...values] of stroke(a))assert(parts[id]&&values.every(Number.isFinite),id)
 }
 assert(Math.abs((Math.max(...y)-Math.min(...y))*100-94)<1e-6)
}
console.log({drawings:checked.length,positions:items.length,partReferences:skus.size,catalogNumbers:catalog.length,wirePaths:Object.keys(strands).length,stops})
module.exports=output.exports
