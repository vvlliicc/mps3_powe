// Run from the repository root with node qa/bl-check.cjs [--json].
// Geometry diagnosis, not service or manufacturing approval.
const es = require('esbuild')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const instrument = {
  name: 'bl-geometry-provenance',
  setup(build) {
    // The BK and GG profiles are not BL geometry.
    build.onLoad({filter:/\/bl\/family\.js$/},()=>({contents:''}))
    build.onLoad({filter: /\/bl\/(kit|cooling)\.js$/}, ({path: file}) => {
      const source = fs.readFileSync(file, 'utf8')
      // Track which primitives are created by the port builder. The assembled
      // port and its host normally appear in the same merged geometry.
      if (file.endsWith('kit.js')) {
        assert(source.includes('const materials=pending.get(g)'))
        return {contents: `export const ports={}, originals={};let active
          export function tagPort(value){active=value}
          ` + source.replace('const materials=pending.get(g)',
            'if(active)(ports[active]??=[]).push(geo);else (originals[g.name]??=[]).push(geo);const materials=pending.get(g)')}
      }
      assert.equal(source.split('part(e.id)').length, 2)
      return {contents: "import {tagPort} from './kit.js'\n" +
        source.replace('part(e.id)', "tagPort(id+'-'+e.id);part(e.id)").replace('points.push({part:e.id','tagPort(null);points.push({part:e.id')}
    })
  }
}
async function scan() {
  const src = (await es.build({stdin:{contents:`export * from './src/bl/exportData.js'
    export {ports,originals} from './src/bl/kit.js'
    export {MeshBVH,ExtendedTriangle} from './src/lib/three-mesh-bvh.module.js'`,resolveDir:process.cwd()},
    alias:{three:path.resolve('src/lib/three.module.min.js')},plugins:[instrument],
    bundle:true,platform:'node',format:'cjs',write:false})).outputFiles[0].text
  const bundle={}
  Function('module',src)(bundle)
  const {T,parts,models,MeshBVH,ExtendedTriangle,ports,originals,coolingLinks,bayLayout,checked}=bundle.exports
  const crossing=require('./bl-triangles.cjs')(T)
  // The esbuild bundle is private to this scan. Make its nearest-point
  // routine use the same surface test when deciding whether distance is zero.
  ExtendedTriangle.prototype.intersectsTriangle=function(other,line){
    return crossing(this,other,null,line)
  }
  const transform=new T.Matrix4()
  const box=g=>{if(!g.boundingBox)g.computeBoundingBox();return g.boundingBox}
  const tree=g=>g.boundsTree??=new MeshBVH(g,{maxLeafSize:12})
  function touches(a,b) {
    if(!box(a).intersectsBox(box(b)))return false
    return tree(a).bvhcast(tree(b),transform,{intersectsTriangles:(t,u)=>crossing(t,u)})
  }
  function separation(a,b,limit=Infinity) {
    if(touches(a,b))return 0
    tree(b)
    const best=tree(a).closestPointToGeometry(b,transform,{},{},0,limit/100)
    return best?best.distance*100:limit
  }
  function distance(ag,bg,limit=Infinity) {
    let min=limit
    for(const a of ag)for(const b of bg){
      if(min===0)return 0
      if(Number.isFinite(min)&&!box(a).clone().expandByScalar(min/100).intersectsBox(box(b)))continue
      min=Math.min(min,separation(a,b,min))
    }
    assert(Number.isFinite(min))
    return +min.toFixed(4)
  }
  const all=Object.keys(parts).filter(k=>!parts[k].vehicle)
  const groups={},bounds={},hits={}
  for(const k of all){
    const node=models[parts[k].file].getObjectByName(k)
    groups[k]=node.children.map(c=>c.geometry)
    bounds[k]=new T.Box3().setFromObject(node)
    hits[k]=[]
    assert(!bounds[k].isEmpty(),k)
    assert(groups[k].every(g=>g.index.count>0&&g.attributes.position.array.every(Number.isFinite)),k)
    node.traverse(o=>assert(o.matrixWorld.equals(transform),k+' needs a world transform'))
  }
  function intersections(a,b){
    const hit=new T.Box3()
    for(const f of groups[a])for(const g of groups[b]){
      if(!box(f).intersectsBox(box(g)))continue
      tree(f).bvhcast(tree(g),transform,{intersectsTriangles(t,u){
        crossing(t,u,hit)
        return false
      }})
    }
    if(!hit.isEmpty())for(const id of [a,b])
      assert(bounds[id].clone().expandByScalar(1e-8).containsBox(hit),a+'/'+b+' outside '+id)
    return hit.isEmpty()?[]:[...hit.min,...hit.max].map(v=>+v.toFixed(3))
  }
  if(process.argv.includes('--pairs')){
    for(const pair of process.argv.slice(process.argv.indexOf('--pairs')+1)){
      const [a,b]=pair.split('/')
      console.log(pair,intersections(a,b).join(' ')||'no crossing')
    }
    return
  }
  if(process.argv.includes('--wire')){
    for(const {id} of coolingLinks){
      for(const target of all){
        if(parts[target].file!=='electro'||!bounds[id].intersectsBox(bounds[target]))continue
        const hit=intersections(id,target)
        if(hit.length)console.log(id,target,hit.join(' '))
      }
    }
    return
  }
  if(process.argv.includes('--locate')){
    for(const k of ['oilFeed','oilReturn','underTie','fuelLine',...coolingLinks.map(l=>l.id)]){
      for(const target of all){
        if(k===target||parts[target].file==='electro'||coolingLinks.some(l=>l.id===k&&l.points.some(p=>p.part===target)))continue
        if(!bounds[k].intersectsBox(bounds[target]))continue
        const hit=intersections(k,target)
        if(hit.length)console.log(k,target,hit.join(' '))
      }
    }
    return
  }
  const out={units:'mm',groups:all.length,stockExcluded:['filter','downpipe','ref2010'],seats:[],links:[],drawingRows:[],pairs:0,candidates:0,contacts:0}
  out.sparkGapMM=[]
  for(const k of ['plug1','plug2','plug3','plug4']){
    const pin=originals[k].at(-2),strap=originals[k].at(-1)
    assert.equal(pin.type,'CylinderGeometry')
    assert.equal(strap.type,'TubeGeometry')
    out.sparkGapMM.push(distance([pin],[strap]))
  }
  for(const link of coolingLinks){
    for(const point of link.points){
      const key=link.id+'-'+point.part
      const port=ports[key]
      assert(port?.length>=3,key)
      assert(port.some(f=>originals[point.part].some(g=>touches(f,g))),key+' floating port')
      assert(port.some(f=>groups[link.id].some(g=>touches(f,g))),key+' floating line')
      const gap=distance(port,originals[point.part])
      const sleeve=distance(port,groups[link.id])
      out.seats.push({line:link.id,host:point.part,portToHost:gap,sleeveToPort:sleeve})
    }
  }
  assert.equal(out.seats.length,40)
  const stock=all.filter(k=>!out.stockExcluded.includes(k))
  for(let i=0;i<stock.length;i++){
    const a=stock[i]
    for(const b of stock.slice(i+1)){
      out.pairs++
      if(!bounds[a].intersectsBox(bounds[b]))continue
      out.candidates++
      if(!groups[a].some(f=>groups[b].some(g=>touches(f,g))))continue
      hits[a].push(b)
      hits[b].push(a)
      out.contacts++
    }
  }
  for(const link of coolingLinks){
    const ends=link.points.map(p=>p.part)
    const incidental=hits[link.id].filter(k=>!ends.includes(k))
    out.links.push({line:link.id,ends,hostNoSurfaceHit:ends.filter(k=>!hits[link.id].includes(k)),
      additionalContacts:incidental,absentFromBayTest:incidental.filter(k=>!bayLayout.includes(k))})
  }
  for(const sheet of checked)for(const row of sheet.items){
    assert(row.ids.length&&row.ids.every(id=>all.includes(id)&&parts[id].esi.some(r=>r.fig===sheet.fig&&r.n===row.n)))
    out.drawingRows.push({figure:sheet.fig,position:row.n,ids:row.ids,grouped:row.group})
  }
  out.inventory=Object.fromEntries(all.map(id=>[id,{stock:stock.includes(id),layer:parts[id].file,esi:!!parts[id].esi,oem:parts[id].oem?.code,contacts:hits[id]}]))
  out.scope='Intersection is a review signal. Zero distance does not establish a sealed connection. Contained geometry may have a positive surface distance.'
  // Regression gates. Contact is necessary here, never sufficient evidence
  // of sealing, fit, clamp pressure, vibration clearance or routing accuracy.
  const required={battery:['batteryBracket'],reflectorL:['bumperR'],reflectorR:['bumperR'],mirrorCab:['windshield'],
    oilFeed:['block','turbo'],oilReturn:['block','turbo','sump'],
    underTie:['pan'],fuelLine:['fuelpump','hpfp','fuelQuick','fuelCouple'],
    boostPipe:['turbo','tmic'],coldPipe:['tmic','throttle'],airPipe:['turbo','mafHose'],
    bpvHose:['airPipe','bpv'],breather:['cover','airPipe'],
    fresh1:['fresh2'],fresh2:['fresh3'],fresh3:['airbox'],joinFuel:['fuelTank','filler']}
  const clearancePairs={battery:['column','strutFL','gearbox','neutral','reverse'],batteryLid:['strutFL'],
    pan:['tyreRR','tyreRL','filler','ventFuel','fuelTank'],fuelTank:['exhaust'],
    rearSeats:['tyreRL','tyreRR','filler','ventFuel','joinFuel','rollValve','evapSnap','canisterBL','evapFilter']}
  const forbidden={oilFeed:['turboStay','preCat','downpipe','manLower'],oilReturn:['rack','turboStay'],
    fuelLine:['bmc','heaterA','acLow'],...clearancePairs}
  const solidInterfaces={fuelLine:['fuelpump','hpfp','fuelQuick','fuelCouple'],
    airPipe:['turbo','mafHose','bpvHose','breather'],breather:['cover','airPipe'],mafHose:['maf','airPipe']}
  for(const [id,targets] of Object.entries(solidInterfaces))
    assert.deepEqual(hits[id].filter(k=>parts[k].file!=='electro').sort(),targets.slice().sort(),id+' solid interfaces')
  for(const [a,b] of [['battery','column'],['column','battery']])
    assert.deepEqual(intersections(a,b),[],a+'/'+b+' spurious crossing coordinates')
  // A piston and its wrist pin have running clearances. Check distinct
  // interfaces in the static pose instead of requiring every mesh to touch.
  const cylinders=[1,2,3,4]
  const valves=['in','ex'].flatMap(side=>Array.from({length:8},(_,i)=>'valve'+side+(i+1)))
  const pinAndRod=cylinders.flatMap(i=>['pin'+i,'rod'+i,'bigEnd'+i])
  const separations=[...valves,...pinAndRod]
  for(const id of separations)assert(stock.includes(id),'Missing stock group '+id)
  for(const i of cylinders){
    required['rings'+i]=['block']
    const piston='piston'+i
    assert(stock.includes(piston),'Missing stock group '+piston)
    assert.deepEqual(hits[piston].filter(k=>separations.includes(k)),[],piston+' crosses the valve or rotating assembly')
    assert(!hits['pin'+i].includes('rod'+i),'Wrist pin crosses rod '+i)
  }
  out.staticChecks={solidInterfaces,forbidden,pistonPairs:separations.length*cylinders.length,pinToRodPairs:cylinders.length,
    fittings:['battery','reflectorL','reflectorR','mirrorCab',...cylinders.map(i=>'rings'+i)].map(id=>[id,...required[id]])}
  for(const [k,ids] of Object.entries(required))for(const target of ids)assert(hits[k].includes(target),k+' no surface contact with '+target)
  for(const [k,ids] of Object.entries(forbidden))for(const target of ids)assert(!groups[k].some(f=>groups[target].some(g=>touches(f,g))),k+' intersects '+target)
  out.staticChecks.surfaceGapsMM={}
  for(const [a,targets] of Object.entries(clearancePairs))for(const b of targets){
    const gap=distance(groups[a],groups[b])
    assert(gap>0,a+'/'+b+' has no positive static separation')
    out.staticChecks.surfaceGapsMM[a+'/'+b]=gap
  }
  for(const row of out.seats)assert(!row.portToHost&&!row.sleeveToPort,'Check port and host '+JSON.stringify(row))
  for(const row of out.links){
    const allowed={waterFeed:['waterBolt'],shiftCable:['cableRubber'],selectCable:['cableRubber']}
    assert.deepEqual(row.hostNoSurfaceHit,[],row.line+' missing an end connection')
    assert.deepEqual(row.additionalContacts,allowed[row.line]||[],row.line+' unexpected crossing or missing bracket')
  }
  for(const g of out.sparkGapMM)assert(g>=.60&&g<=.70,'New spark plug reference gap outside range '+g)
  if(process.argv.includes('--nearest')){
    const [a,b]=process.argv.slice(-2)
    for(const f of groups[a])for(const g of groups[b]){
      const p={},q={}
      tree(g)
      const best=tree(f).closestPointToGeometry(g,transform,p,q,0,.05)
      if(best)console.log(a,b,best.distance*100,p.point.toArray(),q.point.toArray())
    }
    return
  }
  out.staticLineMinimum={mm:10}
  out.linePairs=0
  for(let i=0;i<coolingLinks.length;i++)for(const b of coolingLinks.slice(i+1)){
    const id=coolingLinks[i].id
    out.linePairs++
    const buffered=bounds[id].clone().expandByScalar(out.staticLineMinimum.mm/100)
    if(!buffered.intersectsBox(bounds[b.id]))continue
    const mm=distance(groups[id],groups[b.id],out.staticLineMinimum.mm)
    if(mm<out.staticLineMinimum.mm)out.staticLineMinimum={mm,a:id,b:b.id}
  }
  assert.equal(out.linePairs,190)
  assert(out.staticLineMinimum.mm>0)
  if(!out.staticLineMinimum.a)out.staticLineMinimum={atLeastMM:10}
  if(process.argv.includes('--json'))console.log(JSON.stringify(out,null,2))
  else{
    console.log('BL static geometry review', {groups:all.length,stock:stock.length,pairs:out.pairs,candidates:out.candidates,contacts:out.contacts,positions:out.drawingRows.length,seats:out.seats.length})
    console.log('Spark gaps in mm',out.sparkGapMM)
    console.log('Smallest of '+out.linePairs+' static line-to-line surface distances (mm)',out.staticLineMinimum)
    for(const row of out.links)if(row.additionalContacts.length)console.log('Retained hardware contact',row.line,row.additionalContacts)
    console.log('No stock surface contact:',stock.filter(id=>!hits[id].length))
    console.log(out.scope)
  }
}
scan().catch(err=>{console.error(err);process.exitCode=1})
