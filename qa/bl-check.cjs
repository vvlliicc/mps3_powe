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
    // Split internal mounting hardware from the painted surface, even
    // when these share a selection group in the finished scene.
    build.onLoad({filter:/\/bl\/service-wiring\.js$/},({path:file})=>({
      contents: "import {tagPort} from './kit.js'\n" + fs.readFileSync(file,'utf8')
        .replace("part('tail'+side)","tagPort('carrier-tail'+side);part('tail'+side)")
        .replace("// Both leads","tagPort(null)\n // Both leads")
    }))
    build.onLoad({filter:/\/bl\/wiring\.js$/},({path:file})=>{
      const source=fs.readFileSync(file,'utf8')
      return {contents: "import {tagPort} from './kit.js'\n" + source
        .replace("const latch=dots.hatch","tagPort('carrier-hatch');const latch=dots.hatch")
        .replace("part('tail'+side)","tagPort('carrier-tail'+side);part('tail'+side)")
        .replace("  part(id)\n  box(connector,hop(p,.163","  tagPort('carrier-'+id);part(id)\n  box(connector,hop(p,.163")
        .replace("// The service diagrams identify","tagPort(null)\n// The service diagrams identify")}
    })
    build.onLoad({filter: /\/bl\/(kit|cooling)\.js$/}, ({path: file}) => {
      const source = fs.readFileSync(file, 'utf8')
      // Track which primitives are created by the port builder. The assembled
      // port and its host normally appear in the same merged geometry.
      if (file.endsWith('kit.js')) {
        assert(source.includes('const materials=pending.get(g)'))
        return {contents: `export const ports={}, originals={};let active
          export function tagPort(value){active=value}
          ` + source.replace('const materials=pending.get(g)',
            `const rearSleeve=m.name==='BL quarter lamp sleeve'||m.name==='BL liftgate lamp sleeve'
             const port=rearSleeve?m.name+'-'+g.name:active
             if(port)(ports[port]??=[]).push(geo)
             else (originals[g.name]??=[]).push(geo)
             const materials=pending.get(g)`)}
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
  const carrierGapsMM={}
  for(const id of ['hatch','frontDoorL','frontDoorR','rearDoorL','rearDoorR','tailL','tailR']){
    const hardware=ports['carrier-'+id]
    assert(hardware?.length,id+' carrier missing')
    // The socket must stay behind the exterior. Each joining collar is a
    // separate mounting surface that must reach both the socket and bed.
    if(id.startsWith('tail')){
      const node=models.body.getObjectByName(id)
      const layer=name=>node.children.find(m=>m.material.name===name).geometry
      for(const name of ['BL quarter lamp sleeve','BL liftgate lamp sleeve']){
        const key=name+'-'+id,collar=ports[key]
        assert.equal(collar?.length,name.includes('liftgate')?2:1,key)
        assert.equal(distance([collar[0]],hardware),0,key+' detached from socket')
        if(collar.length===2)assert(touches(...collar),key+' open elbow')
        assert.equal(distance([collar.at(-1)],[layer('Rear lamp bed')]),0,key+' detached from bed')
        for(const material of ['Rear lamp cover','Rear lamp flange'])
          assert(distance(collar,[layer(material)])>.1,key+' reaches '+material)
      }
    }
    const surfaces=id.startsWith('tail')?[id,'quarter'+id.at(-1),'hatch','bumperR']:[id]
    for(const a of surfaces)carrierGapsMM[id+'/'+a]=distance(hardware,originals[a])
  }
  if(process.argv.includes('--carriers')){console.log(carrierGapsMM);return}
  for(const [id,mm] of Object.entries(carrierGapsMM))assert(mm>0,id+' penetrates closed exterior')
  const hubPCD={},rotors={}
  for(const side of ['FL','FR','RL','RR']){
    // CAMS 3-11-002, BL MPS homologation p.6 g4/g5. Measure the
    // braking surfaces independently of the central bell and trim rings.
    const front=side[0]==='F'
    const faces=originals['brake'+side].filter(g=>g.type==='LatheGeometry'?g.parameters.points[1].x>1.2:g.type==='CylinderGeometry'&&g.parameters.radiusTop>1.2)
    assert.equal(faces.length,front?2:1)
    const span=new T.Box3()
    for(const g of faces)span.union(box(g))
    const nominal=span.getSize(new T.Vector3()).multiplyScalar(100)
    const row=rotors['brake'+side]={thicknessMM:+nominal.x.toFixed(3),diameterMM:+nominal.y.toFixed(3)}
    assert.equal(row.thicknessMM,front?25:11)
    assert.equal(row.diameterMM,front?320:280)
    const id='hub'+side
    const studs=originals[id].filter(g=>g.type==='CylinderGeometry'&&g.parameters.radialSegments===12)
    assert.equal(studs.length,5,id+' stud count')
    hubPCD[id]=studs.map(g=>{
      const c=box(g).getCenter(new T.Vector3())
      const pcd=200*Math.hypot(c.y-3.186,c.z+(side[0]==='R'?26.4:0))
      assert(Math.abs(pcd-114.3)<.001,id+' PCD')
      return +pcd.toFixed(3)
    })
  }
  const calipers=require('./bl-caliper.cjs')({T,originals,groups,box,tree,crossing,touches,distance})
  if(process.argv.includes('--brakes')){console.log(calipers);return}
  const {caliperFL,caliperFR,caliperRL,caliperRR}=calipers
  const frontCalipers={caliperFL,caliperFR},rearCalipers={caliperRL,caliperRR}
  if(process.argv.includes('--routes')||process.argv.includes('--all-routes')){
    const requested=process.argv.slice(process.argv.findIndex(s=>['--routes','--all-routes'].includes(s))+1)
    const seen=new Set()
    for(const a of requested){
      assert(groups[a],a)
      console.log('Bounds',a,[...bounds[a].min,...bounds[a].max].map(n=>+n.toFixed(3)).join(' '))
      for(const b of all){
        const pair=[a,b].sort().join('/')
        if(a===b||seen.has(pair)||!bounds[a].intersectsBox(bounds[b])||parts[b].file==='electro'&&!process.argv.includes('--all-routes'))continue
        seen.add(pair)
        const hit=intersections(a,b)
        if(hit.length)console.log(a,b,hit.join(' '))
      }
    }
    return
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
  const out={units:'mm',groups:all.length,stockExcluded:['filter','downpipe','ref2010',...all.filter(k=>parts[k].alternative||parts[k].serviceDetail&&parts[k].spare===true)],seats:[],links:[],drawingRows:[],pairs:0,candidates:0,contacts:0}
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
  // Test each end separately. EWD 0140-7 shows 2X as a common screen.
  // It must meet the paired signal's jacket, not an extra sensor terminal.
  const shields={cmp:'2S',ckp:'2W',knock:'2U',af:'2AD',throttle:'2AK'}
  out.terminals={}
  for(const [id,route] of Object.entries(bundle.exports.strands)){
    const [from,to]=parts[id].ends
    const target=id.endsWith('_2X')?'wire_'+to+'_'+shields[to]:to
    out.terminals[id]=[from,target].map((host,i)=>{
      const p=new T.Vector3(...route.at(i?-1:0))
      const gap=100*Math.min(...groups[host].map(g=>tree(g).closestPointToPoint(p).distance))
      const surface=hits[id].includes(host)
      assert(surface,id+' does not meet '+host)
      // A group hit metres away cannot validate the selected endpoint.
      // The outermost body-route anchor may be buried 42.6 mm in a box.
      const near = new T.Sphere(p,.6)
      const local=groups[id].some(g=>groups[host].some(h=>{
        if(!box(g).intersectsBox(box(h))||!near.intersectsBox(box(h)))return false
        return tree(g).bvhcast(tree(h),transform,{intersectsTriangles:(a,b)=>{
          const patch=new T.Box3()
          crossing(a,b,patch)
          return !patch.isEmpty()&&near.intersectsBox(patch)
        }})
      }))
      assert(local,id+' needs local termination at '+host)
      return {host,surface,centerToSurfaceMM:+gap.toFixed(2)}
    })
  }
  out.serviceReview=require("./esi-detail.cjs")({T,box,parts,callouts:bundle.exports.callouts,groups,originals,bounds,hits,touches,distance,stock})
  out.metrics=Object.fromEntries(all.map(id=>[id,{
    name:parts[id].name,source:parts[id].doc||parts[id].manual,
    sizeMM:bounds[id].getSize(new T.Vector3()).multiplyScalar(100).toArray().map(n=>+n.toFixed(2)),
    triangles:groups[id].reduce((n,g)=>n+g.index.count/3,0)
  }]))
  out.scope='Intersection is a review signal. Zero distance does not establish a sealed connection. Contained geometry may have a positive surface distance.'
  // Regression gates. Contact is necessary here, never sufficient evidence
  // of sealing, fit, clamp pressure, vibration clearance or routing accuracy.
  const required={spare:['cargo'],exhaust:['muffler'],swayF:['linkFL','linkFR','subF'],rack:['subF','psPressure','psReturn','column','tieEndFL','tieEndFR'],bl8:['bl15','batteryBracket'],battery:['batteryBracket'],reflectorL:['bumperR'],reflectorR:['bumperR'],mirrorCab:['windshield'],
    oilFeed:['block','turbo'],oilReturn:['block','turbo','sump'],
    underTie:['pan'],fuelLine:['fuelpump','hpfp','fuelQuick','fuelCouple'],
    boostPipe:['turbo','tmic'],coldPipe:['tmic','throttle'],airPipe:['turbo','mafHose'],
    bpvHose:['airPipe','bpv'],breather:['cover','airPipe'],
    fresh1:['fresh2'],fresh2:['fresh3'],fresh3:['airbox'],joinFuel:['fuelTank','filler']}
  assert.equal(parts.lamp.name,'Front map light')
  assert(parts.wire_sys15.name.includes('Front map light'))
  // The lamps and liftgate leads must clear the underside of the dash.
  const liftgate={
    12:['bcm','hatch'],13:['backWindow','bcm'],
    21:['bcm','tailR'],29:['bcm','tailL'],
    BackupSwitch:['fuseCabin','reversePlug'],ReverseBcm:['bcm','reversePlug'],
    ReverseL:['reversePlug','tailL'],ReverseR:['reversePlug','tailR'],
    StopF23:['fusebox','brake'],HatchBond:[],RearBond:[],
    StopL:['brake','tailL'],StopR:['brake','tailR'],
    TailL:['fusebox','tailL'],TailR:['fusebox','tailR'],
    TurnGroundL:['tailL'],TurnGroundR:['tailR'],StopGroundL:['tailL'],StopGroundR:['tailR'],
    ReGroundL:['tailL'],ReGroundR:['tailR']}
  for(const [route,solids] of Object.entries(liftgate)){
    const id='wire_sys'+route
    assert.deepEqual(hits[id].filter(k=>parts[k].file!=='electro').sort(),solids.slice().sort(),id+' liftgate solid contacts')
  }
  assert.deepEqual(hits.wire_brake_1AB.filter(k=>parts[k].file!=='electro').sort(),['brake','pcm'])
  // A close tail-light bundle must not create a synthetic ground jumper.
  for(const [id,expected] of Object.entries({
    gndG13:['bl49','wire_sysTurnGroundL','wire_sysStopGroundL','wire_sysHatchBond'],
    gndG14:['bl76','wire_sysStopGroundR','wire_sysRearBond'],
    gndG15:['bl49','wire_sysTurnGroundR','wire_sysRearBond'],
    gndG16:['hatchHinge','wire_sysReGroundL','wire_sysReGroundR','wire_sysHatchBond']
  }))assert.deepEqual([...hits[id]].sort(),expected.sort(),id+' body seat and returns')
  // BL ESI 09-19. Require both ends of each of the eight hose sections.
  // The two pump outlets and the two motor leads have separate tests too.
  const washerJoints={
    // bl-pumps separately checks that only the hardware meets the panels.
    washer:['aprons','bl14','bl18','washSeal','washStay'],
    washStay:['washer','ps'],washSeal:['washer','washPump'],
    washPump:['washSeal','washPlug','washFA','washRA'],washPlug:['washPump','wire_sys11','wire_sysWashB'],
    washFA:['washPump','washFB'],washFB:['washFA','washFV'],washFV:['washFB','washFC'],
    washFC:['washFV','washJetR'],washJetR:['washFC','washFD','cowl'],
    washFD:['washJetR','washJetL'],washJetL:['washFD','cowl'],
    washRA:['washPump','washRB'],washRB:['washRA','washRC'],washRC:['washRB','washRV'],
    washRV:['washRC','washRD'],washRD:['washRV','washJetRear'],washJetRear:['washRD','hatch']
  }
  for(const [k,ends] of Object.entries(washerJoints)){
    assert.deepEqual([...hits[k]].sort(),[...ends].sort(),k+' five-door washer contacts')
    if(/^wash[FR][A-D]$/.test(k))assert.deepEqual(parts[k].connects,ends,k+' hose stations')
  }
  out.washerJoints=washerJoints
  for(const [key,ends] of Object.entries({
    wire_sys11:['bcm','washPlug'],wire_sysWashB:['bcm','washPlug'],wire_sys5:['fusebox','ps']
  }))assert.deepEqual(hits[key].filter(k=>parts[k].file!=='electro').sort(),ends,key+' harness contact')
  assert(!hits.wire_sys11.includes('wire_sysWashB'),'Washer motor leads intersect')
  const clearancePairs={
    spare:['exhaust','muffler','shield1','shield2','swayR','subR','bl77'],
    cargo:['exhaust','muffler','swayR','fuelTank','springRL','springRR','armRL','armRR','canisterBL','tankVapourSnap','evapFilter','rollValve','rearSeats'],
    exhaust:['shield1','shield2','shield3','swayR','subR'],
    muffler:['diffuser','shield1','shield2','subR'],
    shield3:['fuelTank'],checkV:['inlet','purge'],evapHose2:['evapHose3'],
    ps:['washer'],psPressure:['psReturn','acLiquid','subF'],psReturn:['acLiquid','subF'],
    masterPrimary:['masterSecondary','clutchSupply'],masterSecondary:['clutchSupply'],
    bmc:['bulk'],
    abs:['strutTower'],caliperFL:['brakeFL','wheelFL'],caliperFR:['brakeFR','wheelFR'],
    caliperRL:['brakeRL','wheelRL','hubRL','speedRL'],caliperRR:['brakeRR','wheelRR','hubRR','speedRR'],
    brakePipeRR:['fuelLine','vapourLine','brakePipeRL','firewall'],
    brakeHoseRL:['rearLinerL','wheelRL'],brakeHoseRR:['rearLinerR','wheelRR'],
    bl8:['neutral','reverse','springFL','gearbox','loomBracket','cableRubber'],
    rack:['swayF','mount1','bl7','bl12','bl22','shaftFL','shaftFR','gearbox','catStay'],
    swayF:['mount1','ps','armFR','armFL','shaftFR','shaftFL'],
    actuator:['preCat'],mount3:['coolant','strutTower'],belt:['acLiquid','subF','mount3'],jointShaft:['oilReturn','rack','clutchDisc'],brakeHoseFL:['frontLinerL','wheelFL'],brakeHoseFR:['frontLinerR','wheelFR'],battery:['column','strutFL','gearbox','neutral','reverse'],batteryLid:['strutFL'],
    pan:['tyreRR','tyreRL','filler','ventFuel','fuelTank'],fuelTank:['exhaust'],
    rearSeats:['tyreRL','tyreRR','filler','ventFuel','joinFuel','rollValve','evapSnap','canisterBL','evapFilter']}
  // Check the back of each lamp with the bonnet shut. Its electrical
  // connections must still meet after changing the projector depth.
  for(const [side,wire] of [['L','wire_sys27'],['R','wire_sys19']]){
    const lamp='light'+side
    required[lamp]=['fender'+side,'bumperF',wire,'hidBallast']
    assert.deepEqual(hits[wire].slice().sort(),['fusebox',lamp],wire+' must reach only the fuse box and its own lamp')
    for(const id of ['hood','bl18','bl23','bl24','aprons','upperTie','radiator','acLiquid','acLow']){
      assert(!hits[lamp].includes(id),lamp+' crosses '+id)
    }
  }
  for(const route of ['ReverseL','ReverseR','ReGroundL','ReGroundR']){
    const checks=['hatch','backWindow','quarter'+route.at(-1)]
    if(route.startsWith('Reverse'))checks.push('filler','rearLinerL','strutRL','brakePipeRR','battery')
    clearancePairs['wire_sys'+route]=checks
  }
  // Verify the pump's signal loom and all four wheel speed branches
  // against every one of the six pressure lines, even near the connector.
  for(const route of [8,25,26,33,34]){
    const key='wire_sys'+route
    clearancePairs[key]=['masterPrimary','masterSecondary','brakePipeFL','brakePipeFR','brakePipeRL','brakePipeRR']
    const side=route===25?'FR':route===33?'FL':null
    if(side){
      const targets=hits[key].filter(k=>parts[k].file!=='electro')
      assert.deepEqual(targets.sort(),['abs','arm'+side,'speed'+side],key+' front wheel branch solid contacts')
      clearancePairs[key].push('frontLiner'+side[1],'strutTower')
    }
  }
  Object.assign(clearancePairs,{
    servoVac:['hoses','airbox','battery','gearbox','batteryBracket','pcmBLMount','clutchSupply','neutralPlug'],
    parkCable:['rearLinerR','rearLinerL','brakeClipRL','brakeClipRR','brakeHoseRL','brakeHoseRR','fuelTank','exhaust','subR','wheelRL','wheelRR'],
    jointCarrier:['jointShaft','oilFeed','turboStay','catStay'],cableClip:['column'],rackScreen:['psReturn','psPressure'],
    shaftLockFL:['brakeFL'],shaftLockFR:['brakeFR']
  })
  const forbidden={oilFeed:['turboStay','preCat','downpipe','manLower'],oilReturn:['rack','turboStay'],
    fuelLine:['bmc','heaterA','acLow'],...clearancePairs}
  const solidInterfaces={fuelLine:['fuelpump','hpfp','fuelQuick','fuelCouple','tankFeedSnap'],
    airPipe:['turbo','mafHose','bpvHose','breather','wgReturn'],breather:['cover','airPipe'],mafHose:['maf','airPipe'],
    wgReturn:['wastegate','airPipe'],wgHose:['wastegate','actuator'],
    boostPipe:['turbo','tmic'],coldPipe:['tmic','throttle'],bpv:['tmic','bpvHose'],bpvHose:['bpv','airPipe','inlet'],
    vacHose:['inlet','chamber','swirl'],vacSwirl:['swirl','vAct'],checkV:['evapHose2','evapHose3'],
    evapHose2:['checkV','purge'],evapHose3:['checkV','inlet'],
    fresh1:['upperTie','fresh2'],fresh2:['fresh1','fresh3'],fresh3:['fresh2','airbox'],
    ventFuel:['fuelTank','filler'],joinFuel:['fuelTank','filler'],refuel:['fuelTank'],filler:['joinFuel','ventFuel','fillerCap','neckProtector','fillerShield'],
    tankVapourSnap:['canisterBL','vapourLine'],vapourLine:['tankVapourSnap','purge']}
  const serviceInterfaces={
    servoVac:['inlet','bmc'],parkCable:['parkAdjust','parkNuts','caliperRR','caliperRL','rearBody'],
    rackScreen:['rack'],interlockPlug:['interlock'],cableClip:['shiftCable','selectCable'],
    cableBoot:['firewall','bl63','shiftCable','selectCable'],
    jointCarrier:['block','jointBearing','jointDustL','jointDustR'],
    jointClip:['jointShaft','shaftFR'],pcvRing:['pcvSeparator','pcv'],
    pumpOSeal:['block','coolPump'],dipSeal:['dip','block'],ocvBolt:['ocv','head','cover'],
    flywheel:['clutchDisc','pressurePlate','crankshaft'],pilotBearing:['crankshaft'],
    clutchDisc:['flywheel','pressurePlate'],pressurePlate:['clutchDisc','flywheel','releaseBearing'],
    releaseBearing:['clutchFork','pressurePlate'],clutchFork:['releaseBearing','slave','clutchBoot'],
    diffSealL:['gearbox','shaftFL'],diffSealR:['gearbox','jointShaft'],
    shaftFL:['hubFL','shaftClipFL','gearbox','diffSealL','shaftLockFL'],shaftFR:['hubFR','jointShaft','jointClip','shaftLockFR'],
    jointShaft:['shaftFR','gearbox','diffSealR','jointClip','jointBearing','jointDustR','jointDustL'],shaftClipFL:['shaftFL','gearbox'],
    pcv:['inlet','pcvSeparator','pcvRing'],pcvSeparator:['block','pcv','pcvRing'],actuator:['turbo','wgHose'],wastegate:['turbo','wgHose','wgReturn'],mount3:['bl15','timingCover'],
    neutralPlug:['neutral'],reversePlug:['reverse'],clutchPlug:['clutch'],
    clutch:['clutchPedal','clutchPlug'],clutchPedal:['clutch','clutchMaster','interlock'],tpSensor:['throttle'],
    belt:['crankPulley','acComp','alternator','pumpPulley','beltIdler1','beltIdler2','beltAuto'],
    crankLock:['crankPulley'],crankPulley:['crankshaft','belt','crankLock'],pumpPulley:['coolPump','belt'],
    alternator:['belt','genBLRotor'],genBLFront:['genBLBearing','genBLStator','genBLRear','timingCover'],beltIdler1:['belt','timingCover'],beltIdler2:['belt','timingCover'],beltAuto:['belt','timingCover']}
  for(const side of ['FL','FR']){
    const pipe='brakePipe'+side,hose='brakeHose'+side,clip='brakeClip'+side
    serviceInterfaces['hub'+side]=['arm'+side,'shaft'+side,'brake'+side,'wheel'+side,'shaftLock'+side]
    serviceInterfaces['ballJoint'+side]=['arm'+side]
    serviceInterfaces['tieEnd'+side]=['arm'+side,'rack']
    serviceInterfaces['link'+side]=['strut'+side,'swayF','damper'+side]
    serviceInterfaces[pipe]=['abs',clip,hose]
    serviceInterfaces[clip]=[pipe,hose]
    serviceInterfaces[hose]=[pipe,clip,'caliper'+side,'strut'+side]
    serviceInterfaces['caliper'+side]=['arm'+side,hose]
  }
  for(const side of ['RL','RR']){
    const pipe='brakePipe'+side,hose='brakeHose'+side,clip='brakeClip'+side
    serviceInterfaces['hub'+side]=['arm'+side,'brake'+side,'wheel'+side]
    serviceInterfaces[pipe]=['abs',clip,hose]
    serviceInterfaces[clip]=[pipe,hose]
    serviceInterfaces[hose]=[pipe,clip,'caliper'+side]
    serviceInterfaces['caliper'+side]=['arm'+side,hose,'parkCable']
  }
  for(const id of ['psPressure','psReturn'])serviceInterfaces[id]=['ps','rack']
  for(const id of ['masterPrimary','masterSecondary'])serviceInterfaces[id]=['bmc','abs']
  Object.assign(required,{neckDust:['neckProtector'],pumpSeal:['fuelpump','fuelTank'],pumpRing:['fuelpump'],tankStraps:['fuelTank'],gearOil:['gearbox']})
  const drift=[]
  for(const [id,targets] of Object.entries({...solidInterfaces,...serviceInterfaces})){
    const actual=hits[id].filter(k=>parts[k].file!=='electro')
    const missing=targets.filter(k=>!actual.includes(k)),extra=actual.filter(k=>!targets.includes(k))
    if(missing.length||extra.length)drift.push({id,missing,extra})
  }
  assert.deepEqual(drift,[],'Unexpected or missing solid contacts')
  // Witness the tube itself at each end. Contact elsewhere in a group
  // (for instance its clamp) must not mask a detached terminal.
  const tubeEnds={
    servoVac:[['inlet','bmc']],parkCable:[['parkAdjust','parkCable'],['parkCable','caliperRR'],['parkCable','caliperRL']],
    pcv:[['pcv','inlet']],evapHose2:[['checkV','purge']],evapHose3:[['checkV','inlet']],filler:[['joinFuel','fillerCap'],['ventFuel','filler']],
    fuelLine:[['fuelpump','hpfp']],ventFuel:[['fuelTank','filler']],joinFuel:[['fuelTank','filler']],
    vapourLine:[['tankVapourSnap','purge']],airPipe:[['turbo','mafHose']],
    mafHose:[['airPipe','maf'],['airPipe','airPipe']],breather:[['cover','airPipe']],boostPipe:[['turbo','tmic']],
    coldPipe:[['tmic','throttle']],bpvHose:[['bpv','inlet'],['bpv','airPipe']],
    vacHose:[['swirl','chamber'],['chamber','inlet']],vacSwirl:[['swirl','vAct']],
    wgHose:[['actuator','wastegate']],wgReturn:[['wastegate','airPipe']],
    oilFeed:[['turbo','block']],oilReturn:[['turbo','sump']],
    brakePipeFL:[['abs','brakeHoseFL']],brakeHoseFL:[['brakePipeFL','caliperFL']],
    brakePipeFR:[['abs','brakeHoseFR']],brakeHoseFR:[['brakePipeFR','caliperFR']],
    brakePipeRL:[['abs','brakeHoseRL']],brakeHoseRL:[['brakePipeRL','caliperRL']],
    brakePipeRR:[['abs','brakeHoseRR']],brakeHoseRR:[['brakePipeRR','caliperRR']],
    psPressure:[['ps','rack']],psReturn:[['ps','rack']],
    masterPrimary:[['bmc','abs']],masterSecondary:[['bmc','abs']],
    fresh2:[['fresh1','fresh3']],fresh3:[['fresh2','airbox']]
  }
  out.tubeEnds=[]
  for(const [id,runs] of Object.entries(tubeEnds)){
    const duct=id.startsWith('fresh')
    const tubes=duct?[originals[id][0]]:originals[id].filter(g=>g.type==='TubeGeometry')
    if(id==='bpvHose')tubes.sort((a,b)=>a.parameters.radius-b.parameters.radius)
    assert.equal(tubes.length,runs.length,id+' unexpected tube count')
    for(const [i,g] of tubes.entries()){
      const n=duct?36:g.parameters.tubularSegments,d=duct?24:g.parameters.radialSegments
      const pos=g.attributes.position
      assert.equal(pos.count,(n+1)*(d+1))
      const limit=duct?Math.ceil(n*.33):Math.max(1,Math.ceil(n*Math.min(.33,.58/g.parameters.path.getLength())))
      for(const [end,target] of runs[i].entries()){
        const start=end?n-limit:0
        const p=new T.BufferGeometry(),index=[]
        p.setAttribute('position',new T.BufferAttribute(pos.array.slice(3*start*(d+1),3*(start+limit+1)*(d+1)),3))
        for(let j=0;j<limit;j++)for(let k=0;k<d;k++){
          const a=j*(d+1)+k,b=a+d+1
          index.push(a,b,a+1,b,b+1,a+1)
        }
        p.setIndex(index)
        const host=id===target?originals[id].filter(other=>other!==g):groups[target]
        let patch=p
        const cuff=['joinFuel','ventFuel'].includes(id)
        if(cuff){
          // The two open sleeves seat on their inside lips. Their outer
          // skins are separated from the rigid pipe by the hose wall.
          patch=originals[id][1+end*2]
          assert.equal(patch.type,'BufferGeometry')
          assert.equal(distance([p],[patch]),0,id+' detached inner lip')
        }
        const gapMM=distance([patch],host)
        out.tubeEnds.push({id,run:i+1,end,target,segments:limit,of:n,cuff,gapMM})
        assert.equal(gapMM,0,id+' tube '+(i+1)+' end '+end+' detached from '+target)
      }
    }
  }
  assert.equal(out.tubeEnds.length,84)
  const routeReview=require('./bl-route-baseline.json')
  assert.equal(new Set(routeReview).size,43)
  out.routeReview=routeReview.map(pair=>{
    const [a,b]=pair.split('/')
    assert(stock.includes(a)&&stock.includes(b)&&[a,b].some(k=>solidInterfaces[k]),pair+' outside route audit')
    const observed=hits[a].includes(b)
    const endpoints=intersections(a,b)
    assert.equal(!!endpoints.length,observed,pair+' scan and witness disagree')
    const gapMM=observed?0:distance(groups[a],groups[b])
    if(!observed)assert(gapMM>0,pair+' clearance')
    return {pair,observed,endpoints,gapMM}
  })
  // Duct No. 1 touches its front support only through its mounting tabs.
  const support=intersections('fresh1','upperTie')
  assert(support[4]<7.08&&support[1]>6.88,'Intake mouth crosses radiator support')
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
  out.staticChecks={hubPCD,rotors,frontCalipers,rearCalipers,carrierGapsMM,solidInterfaces,serviceInterfaces,forbidden,pistonPairs:separations.length*cylinders.length,pinToRodPairs:cylinders.length,
    fittings:['battery','reflectorL','reflectorR','mirrorCab',...cylinders.map(i=>'rings'+i)].map(id=>[id,...required[id]])}
  for(const [k,ids] of Object.entries(required))for(const target of ids)assert(hits[k].includes(target),k+' no surface contact with '+target)
  for(const [k,ids] of Object.entries(forbidden))for(const target of ids)assert(!groups[k].some(f=>groups[target].some(g=>touches(f,g))),k+' intersects '+target)
  out.staticChecks.pilotRecessMM=+((bounds.crankshaft.max.x-bounds.pilotBearing.max.x)*100).toFixed(4)
  assert(out.staticChecks.pilotRecessMM>=4&&out.staticChecks.pilotRecessMM<=5,'Pilot bearing outside am3zzw00007712 depth range')
  // A plane touch at the diaphragm lip is expected in this static pose.
  // Requiring only a hit would miss several millimetres of penetration.
  const bearingLip=intersections('releaseBearing','pressurePlate')
  assert(bearingLip.length===6&&bearingLip[0]===bearingLip[3],'Release collar crosses diaphragm tips')
  const clip=bounds.shaftClipFL
  const axis=box(originals.shaftFL[0]).getCenter(new T.Vector3())
  const clipMM=+(100*(clip.max.z-clip.min.z)).toFixed(3)
  assert.equal(clipMM,33.2,'Inboard drive shaft clip OD, am3zzw00008761')
  assert(axis.y-clip.min.y>clip.max.y-axis.y&&Math.abs((clip.min.z+clip.max.z)/2-axis.z)<.00001,'Clip opening faces upwards')
  out.staticChecks.shaftClipMM=clipMM
  const jclip=bounds.jointClip,shaftAxis=box(originals.jointShaft[0]).getCenter(new T.Vector3())
  const jointClipMM=+(100*(jclip.max.z-jclip.min.z)).toFixed(3)
  assert(jointClipMM>0&&jointClipMM<=31.2,'RH end clip OD above am3uuw00006183 maximum')
  assert(shaftAxis.y-jclip.min.y>jclip.max.y-shaftAxis.y&&Math.abs((jclip.min.z+jclip.max.z)/2-shaftAxis.z)<.00001,'Intermediate shaft clip opening must face up')
  out.staticChecks.jointClipMM=jointClipMM
  // Identify the actual stop bead, cuffs and bands by primitive shape.
  // Both straight terminal sections are parallel to the X axis.
  const axial=g=>box(g).max.x-box(g).min.x
  const stop=(id,z)=>{
    const beads=originals[id].filter(g=>g.type==='TorusGeometry'&&Math.abs(box(g).getCenter(new T.Vector3()).z-z)<.01)
    assert.equal(beads.length,1,id+' bead at '+z)
    return box(beads[0])
  }
  const sleeve=id=>{
    const bands=originals[id].filter(g=>g.type==='BufferGeometry'&&axial(g)>.06).map(box).sort((a,b)=>a.min.x-b.min.x)
    const tubes=originals[id].filter(g=>g.type==='TubeGeometry')
    assert.equal(bands.length,2,id+' requires two clamp bands')
    assert.equal(tubes.length,1,id+' requires one continuous tube')
    return {left:bands[0],right:bands[1],tube:box(tubes[0])}
  }
  const vent=sleeve('ventFuel'),joint=sleeve('joinFuel')
  const tankBreather=stop('fuelTank',-20.48).max.x,neckBreather=stop('filler',-20.48).min.x
  const tankFiller=stop('fuelTank',-20.77).max.x,neckFiller=stop('filler',-20.77).min.x
  const axialDimensions=[
    ['am3uuw00007306','Breather hose, tank stop to hose edge',vent.tube.min.x-tankBreather,0,15],
    ['am3uuw00007306','Breather hose, tank stop to first band edge',vent.left.min.x-tankBreather,20,20],
    ['am3uuw00007307','Breather hose, neck stop to hose edge',neckBreather-vent.tube.max.x,0,1],
    ['am3uuw00007307','Breather hose, neck edge to band edge',vent.tube.max.x-vent.right.max.x,6,6],
    ['am3zzw00012204','Joint hose, tank stop to hose edge',joint.tube.min.x-tankFiller,0,5],
    ['am3zzw00012204','Joint hose, tank stop to band center',joint.left.getCenter(new T.Vector3()).x-tankFiller,13,13],
    ['am3zzw00012204','Joint hose, neck stop to hose edge',neckFiller-joint.tube.max.x,0,5],
    ['am3zzw00012204','Joint hose, neck stop to band center',neckFiller-joint.right.getCenter(new T.Vector3()).x,13,13]
  ]
  out.staticChecks.clampDimensions=axialDimensions.map(([figure,label,delta,min,max])=>{
    const mm=+(100*delta).toFixed(3)
    assert(mm>=min&&mm<=max,label+' outside '+min+'–'+max+' mm at '+mm)
    return {figure,label,mm,min,max}
  })
  out.staticChecks.surfaceGapsMM={}
  for(const [a,targets] of Object.entries(clearancePairs))for(const b of targets){
    const gap=distance(groups[a],groups[b])
    assert(gap>0,a+'/'+b+' has no positive static separation')
    out.staticChecks.surfaceGapsMM[a+'/'+b]=gap
  }
  for(const row of out.seats)assert(!row.portToHost&&!row.sleeveToPort,'Check port and host '+JSON.stringify(row))
  for(const row of out.links){
    const allowed={waterFeed:['waterBolt'],shiftCable:['cableRubber','cableClip','cableBoot'],selectCable:['cableRubber','cableClip','cableBoot']}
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
