// BL ESI 04-11. Inspect actual primitive surfaces before material merging
// and the assembled wheel after merging. No imported shape constants.
const assert=require('node:assert/strict')
module.exports=function brakes({T,originals,groups,box,tree,crossing,touches,distance}){
 // LHD master cylinder, am3uuw00005754. A shared group can
 // falsely pass the hose checks with a disconnected tank. Check both
 // cylinder-seat-rubber-neck-tank paths separately, before merging.
 const master=originals.bmc
 const cylinders=(radius,height)=>master.filter(g=>g.type==='CylinderGeometry'&&
   Math.abs(g.parameters.radiusTop-radius)<1e-6&&Math.abs(g.parameters.height-height)<1e-6)
 const body=cylinders(.341,1.257),tank=master.filter(g=>g.type==='RoundedBoxGeometry'&&
   Math.abs(box(g).getSize(new T.Vector3()).x-1.428)<1e-4)
 const seats=cylinders(.134,.188),rubber=cylinders(.119,.061)
 const necks=master.filter(g=>g.type==='CylinderGeometry'&&g.parameters.radiusTop===.115&&g.parameters.radiusBottom===.083)
 assert.equal(tank.length,1);assert.equal(body.length,1)
 for(const pair of [seats,rubber,necks,cylinders(.092,.113)])assert.equal(pair.length,2,'Master cylinder pair')
 assert.equal(cylinders(.067,.077).length,3,'LHD shield nuts')
 for(const seat of seats){
  assert(touches(body[0],seat),'Master seat detached from cylinder')
  const rings=rubber.filter(g=>touches(seat,g))
  assert.equal(rings.length,1,'Master grommet detached')
  const pipes=necks.filter(g=>touches(g,rings[0]))
  assert.equal(pipes.length,1,'Master neck detached')
  assert(touches(pipes[0],tank[0]),'Master neck detached from reservoir')
 }
 for(const pair of [seats,rubber,necks])assert(distance([pair[0]],[pair[1]])>0,'Master connections merged')
 // ESI 04-15 am3uuw00002730. Use actual end points to identify
 // each union, in order looking toward the pump face from vehicle front.
 // A contact anywhere along an unrelated pipe stub is insufficient.
 const block=originals.abs.find(g=>g.type==='RoundedBoxGeometry'&&box(g).getSize(new T.Vector3()).x>.9)
 const ports=[]
 for(const [i,key] of ['masterSecondary','brakePipeFL','brakePipeFR','masterPrimary','brakePipeRR','brakePipeRL'].entries()){
  const line=originals[key].filter(g=>g.type==='TubeGeometry')
  assert.equal(line.length,1,key+' one continuous pipe')
  const end=line[0].parameters.path.getPoint(key.startsWith('master')?1:0)
  const unions=originals[key].filter(g=>g.type==='CylinderGeometry'&&g.parameters.radialSegments===6&&
   box(g).getCenter(new T.Vector3()).distanceTo(end)<.13)
  assert.equal(unions.length,1,key+' union at controller')
  assert(touches(unions[0],block)&&touches(line[0],block),key+' pipe and union must both reach the controller')
  const axis=i<4?'y':'z'
  assert(box(unions[0]).max[axis]>box(block).max[axis],key+' wrong mounting face')
  if(i!==0&&i!==4)assert(ports.at(-1).x<end.x,key+' HU/CM port order')
  ports.push(end)
 }
 assert(!originals.abs.some(g=>g.type==='TubeGeometry'),'detached pipe sections grouped with controller')
 assert(distance(groups.abs,groups.strutTower)>0,'DSC connector crosses strut tower')
 const results={}
 for(const side of ['FL','FR','RL','RR']){
  const key='caliper'+side,s=side[1]==='L'?1:-1,front=side[0]==='F'
  const pieces=originals[key],wheel=groups['wheel'+side],hose=groups['brakeHose'+side]
  // A floating support bridge can have the correct diameter and still
  // be disconnected from the two mounting lugs. Traverse actual contacts.
  const pending=new Set(pieces),connected=new Set([pieces[0]])
  for(const g of connected){
   pending.delete(g)
   for(const h of pending)if(!connected.has(h)&&touches(g,h))connected.add(h)
  }
  assert.equal(pending.size,0,key+' detached carrier or hardware')
  const points=g=>g.attributes.position
  const pos=(g,i)=>new T.Vector3().fromBufferAttribute(points(g),i)
  const bore=pieces.filter(g=>g.type==='BufferGeometry'&&points(g).count===114)
  const radii=g=>[0,57].map(i=>+pos(g,i).distanceTo(pos(g,i+28)).toFixed(5))
  const cylinders=(r,width)=>pieces.filter(g=>g.type==='CylinderGeometry'&&
    Math.abs(g.parameters.radiusTop-r)<1e-6&&Math.abs(g.parameters.height-width)<1e-6)
  let piston,section={}
  if(front){
   // There is one single-piston section per side and a pair of guides.
   // 57 mm is a replacement part reference. ESI supplies the layout only.
   const barrel=bore.filter(g=>radii(g).every(v=>v===.57)).sort((a,b)=>box(b).getSize(new T.Vector3()).x-box(a).getSize(new T.Vector3()).x)
   assert.equal(barrel.length,3,key+' piston wall, outer lip and seal land')
   piston=barrel[0]
   assert.equal(+pos(piston,0).distanceTo(pos(piston,28)).toFixed(5),.57)
   assert(box(piston).min.z>0,key+' should be ahead of axle, am3zzw00010298')
   const dust=bore.find(g=>radii(g).every(v=>v===.55))
   const hydraulic=bore.find(g=>radii(g).every(v=>v===.618))
   assert(dust&&hydraulic&&touches(piston,barrel[1]),key+' missing seal section')
   const profile=g=>Math.round(1000*(s*box(g).getCenter(new T.Vector3()).x-7.675))
   assert(profile(dust)>profile(hydraulic),key+' dust boot must face pad')
   assert(bore.some(g=>g!==dust&&radii(g).every(v=>v===.55)&&touches(g,dust)),key+' piston lip')
   assert(bore.some(g=>g!==hydraulic&&radii(g).every(v=>v===.618)&&touches(g,hydraulic)),key+' seal land')
   section.pistonMM=+(pos(piston,0).distanceTo(pos(piston,28))*100).toFixed(3)
  }else{
   // ESI am3uuw00003136. Check the piston and seal seating, without
   // treating the modelled diameter as a Mazda specification.
   const seals=pieces.filter(g=>g.type==='TorusGeometry'&&g.parameters.radius>.18)
   const body=cylinders(.254,.246),screw=cylinders(.18,.055)
   assert.equal(body.length,1);assert.equal(screw.length,1);assert.equal(seals.length,2)
   piston=screw[0]
   assert(box(piston).max.z< -26.4,key+' should trail the axle, am3zzw00007511')
   assert(touches(seals[0],seals[1])&&seals.some(g=>touches(g,piston))&&seals.some(g=>touches(g,body[0])),key+' rear dust seal')
  }
  const guides=front?cylinders(.058,.437):cylinders(.054,.398)
  const boots=front?cylinders(.091,.111):cylinders(.08,.126)
  const caps=front?cylinders(.092,.058):cylinders(.085,.075)
  const mount=front?cylinders(.093,.079):cylinders(.084,.085)
  const bleed=front?cylinders(.038,.083):cylinders(.039,.09)
  const cover=front?cylinders(.054,.079):cylinders(.051,.088)
  for(const pair of [guides,boots,caps,mount])assert.equal(pair.length,2,key+' fastening pair')
  assert.equal(bleed.length,1);assert.equal(cover.length,1)
  assert(touches(bleed[0],cover[0])&&box(bleed[0]).min.y>box(piston).getCenter(new T.Vector3()).y,key+' capped upper bleeder')
  const springs=pieces.filter(g=>g.type==='TubeGeometry')
  assert.equal(springs.length,front?1:2,key+' retaining and return springs')
  const anchors=front?cylinders(.035,.025):cylinders(.039,.033)
  assert(anchors.length===2&&springs.some(g=>anchors.every(h=>touches(g,h))),key+' spring feet')
  if(!front)assert(springs.some(g=>cylinders(.056,.064).some(h=>touches(g,h))),key+' lever spring')
  // Ring sectors of the pair of linings. Measure their two parallel
  // faces independently of the metal backing and disc trim.
  const linings=pieces.filter(g=>g.type==='BufferGeometry'&&(front?points(g).count===46&&box(g).max.z>1.52:points(g).count===38&&box(g).min.z< -27.5)&&box(g).getSize(new T.Vector3()).x<1e-6)
  assert.equal(linings.length,8,key+' two friction faces and two backing plates')
  const face=linings.map(g=>s*box(g).getCenter(new T.Vector3()).x).sort((a,b)=>a-b)
  const pads=[face[3]-face[2],face[5]-face[4]].map(x=>+(100*x).toFixed(3))
  assert(pads.every(x=>x>2),key+' above ESI id045000800100 reference minimum')
  const disc=originals['brake'+side].filter(g=>g.type==='LatheGeometry'?g.parameters.points[1].x>1.2:g.type==='CylinderGeometry'&&g.parameters.radiusTop>1.2)
  const axial=disc.flatMap(g=>[s*box(g).min.x,s*box(g).max.x])
  const padGaps=[Math.min(...axial)-face[3],face[4]-Math.max(...axial)].map(x=>+(100*x).toFixed(3))
  assert(padGaps.every(x=>x>0&&x<1),key+' released pose, visual test only')
  const upright=groups['arm'+side]
  const feet=pieces.filter(g=>upright.some(h=>touches(g,h)))
  assert.equal(feet.length,2,key+' two carrier arms must reach the upright')
  assert(feet.every(g=>g.type==='CylinderGeometry'),key+' carrier lugs')
  assert(distance(groups[key],groups['hub'+side])>0,key+' support touches rotating hub')
  // Reject an incidental hose crossing elsewhere on the casting. Only
  // the spigot and hexagonal fitting should intersect the hose assembly.
  const hoseHits=pieces.filter(g=>hose.some(h=>touches(g,h)))
  const inlet=front?cylinders(.121,.103):cylinders(.105,.127)
  const nut=front?cylinders(.084,.047):cylinders(.092,.062)
  const flexible=originals['brakeHose'+side].filter(g=>g.type==='TubeGeometry')
  const pipe=originals['brakePipe'+side].filter(g=>g.type==='TubeGeometry')
  for(const pair of [inlet,nut,flexible,pipe])assert.equal(pair.length,1,key+' inlet components')
  assert(hoseHits.length===2&&hoseHits.includes(inlet[0])&&hoseHits.includes(nut[0]),key+' unrelated hose contact')
  assert(touches(inlet[0],flexible[0]),key+' flexible hose misses the inlet')
  const join=pipe[0].parameters.path.getPoint(1)
  assert(join.distanceTo(flexible[0].parameters.path.getPoint(0))<1e-5,key+' broken pipe joint')
  const end=flexible[0].parameters.path.getPoint(1)
  assert(box(inlet[0]).containsPoint(end),key+' hose terminal outside inlet')
  const centre=box(disc[0]).getCenter(new T.Vector3())

  // Rotate the complete rim, not only a spoke. The valve is asymmetric.
  const m=new T.Matrix4(),a=new T.Matrix4().makeTranslation(0,centre.y,centre.z)
  const b=new T.Matrix4().makeTranslation(0,-centre.y,-centre.z),rotation=new T.Matrix4()
  const fixed=[...groups[key],...hose]
  for(let degrees=0;degrees<360;degrees++){
   m.multiplyMatrices(a,rotation.makeRotationX(degrees*Math.PI/180)).multiply(b)
   for(const f of fixed)for(const g of wheel){
    if(tree(f).bvhcast(tree(g),m,{intersectsTriangles:(x,y)=>crossing(x,y)}))
      assert.fail(key+' wheel crosses '+(hose.includes(f)?'hose':'caliper')+' at '+degrees+'°')
   }
  }
  results[key]={...section,carrierArms:feet.length,hoseSeats:hoseHits.length,padThicknessMM:pads,
    releasedGapsMM:padGaps,wheelSamples:360}
 }
 return results
}
