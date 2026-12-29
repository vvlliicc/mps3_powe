// Dimensions in mm. Sample the actual merged meshes rather than the spec object.
const assert=require('node:assert/strict')
const {T,parts,models,vehicles}=require('./check.cjs')
const {base,pages,figures}=require('./src/mps/workshop.json')
const refs={
 bk:{size:[4435,1765,1465],track:[1535,1525],base:2640,discs:[320,280],gear:'A26M-R',outlets:1,
     front:[6,'696845020'],rear:[9,'696804284'],trans:'275443908',bumper:'892004558',backBumper:'892397244'},
 gg:{size:[4765,1780,1430],track:[1540,1540],base:2675,discs:[320,314],gear:'A26MX-R',outlets:2,
     front:[9,'589192908'],rear:[8,'589369528'],trans:'235344775',bumper:'668326842',backBumper:'668817572'}
}
for(const [c,ref] of Object.entries(refs)){
 const spec=vehicles[c],ids=Object.keys(parts).filter(k=>parts[k].vehicle===c)
 const id=k=>c+(k==='MPS'?'':'_')+k
 const mesh=k=>models.body.getObjectByName(id(k))
 const box=k=>new T.Box3().setFromObject(mesh(k))
 const size=k=>box(k).getSize(new T.Vector3()).multiplyScalar(100)
 // Exclude raised lettering when finding the tyre centre plane.
 const rubber=k=>new T.Box3().setFromObject(mesh(k).children[0]).getCenter(new T.Vector3()).multiplyScalar(100)
 const at=k=>box(k).getCenter(new T.Vector3()).multiplyScalar(100)
 const mm=(a,b,why,tol=.11)=>assert(Math.abs(a-b)<=tol,c+' '+why+' '+a+' vs '+b+' mm')
 assert.deepEqual(spec.dimensions,[...ref.size,ref.base])
 assert.deepEqual(spec.track,ref.track)
 assert.deepEqual(spec.brakes,ref.discs)
 assert.equal(spec.gear,ref.gear)
 assert.equal(parts[id('trans')].transmission,ref.gear)
 const actual=[(box('bumperF').max.z-box('bumperR').min.z)*100,size('MPS').x,box('roof').max.y*100]
 actual.forEach((n,i)=>mm(n,ref.size[i],'body datum '+i,1.5))
 for(const s of ['L','R'])for(const [n,which] of ['F','R'].entries()){
  const post=which+s,k='tyre'+post
  mm(rubber(k).x,(s==='L'?1:-1)*ref.track[n]/2,post+' half-track')
  mm(at(k).z,n?-ref.base:0,post+' axle')
  mm(size(k).y,650.7,post+' tyre')
  mm(box(k).min.y*100,0,post+' ground')
  mm(size('disc'+post).y,ref.discs[n],post+' rotor')
  mm(at('disc'+post).z,at(k).z,post+' disc centre')
  assert(box('hub'+post).intersectsBox(box('disc'+post)))
  assert.equal(!!mesh('cv'+post),!n||c==='gg')
 }
 assert.equal(!!mesh('upperFL'),c==='gg')
 assert.equal(!!mesh('strutFL'),c==='bk')
 for(const key of ['prop','coupling','rearDiff','transfer','transferCooler'])assert.equal(!!mesh(key),c==='gg')
 for(const [k,imgs] of Object.entries(figures[c]))assert(pages[c][k]&&imgs.length&&imgs.every(i=>/^\d+$/.test(i)))
 for(const k of ['bumper','backBumper','trans'])assert(figures[c][k].includes(ref[k]))
 for(const k of ['front','rear']){
  const [count,drawing]=ref[k]
  assert.equal(figures[c][k][k==='rear'&&c==='gg'?1:0],drawing)
  const rows=ids.map(i=>parts[i]).filter(p=>p.section===k).flatMap(p=>p.drawingRows)
  assert.deepEqual([...new Set(rows)].sort((a,b)=>a-b),Array.from({length:count},(_,i)=>i+1))
 }
 let ends=0
 for(const key of ids){
  const p=parts[key]
  assert.equal(key,id(p.key))
  assert(p.spare&&p.study&&p.system)
  assert.equal(p.manual,p.section==='spec'?spec.specification:base[c]+pages[c][p.section])
  if(!p.ends)continue
  assert.equal(p.connects.length,2)
  p.ends.forEach((pt,i)=>{
   for(const k of [p.key,p.connects[i]]){
    const distance=box(k).distanceToPoint(new T.Vector3(...pt))
    mm(100*distance,0,key+' endpoint '+i+' in '+k,.15)
   }
   ends++
  })
 }
 assert.equal(ids.filter(k=>parts[k].inlet).length,ref.outlets)
 for(const s of c==='gg'?['L','R']:['L']){
  assert.deepEqual(parts[id('exit'+s)].inlet,parts[id('outPipe'+s)].ends[1])
 }
 console.log(c.toUpperCase(),{groups:ids.length,bodyDatumsMm:actual.map(n=>n.toFixed(1)),endpointsInBounds:ends,suspensionRows:ref.front[0]+ref.rear[0]})
}
