// MZR 2.3 DISI Turbo. Dimensions in mm. Re-read the intervals with
// python3 qa/engine-source.py <ESI archive>. Never import machining dimensions
// from the geometry generator under test.
const assert = require('node:assert/strict')
const {models, parts, stroke, T} = require('../check.cjs')
// [A13 table row, metric interval on that row (zero-based), low, high].
// The first, second and oil ring have distinct specifications.
const spec = {
  "valveIn":[9,0,102.99,103.79], "valveEx":[9,1,104.25,105.05],
  "stemIn":[11,0,5.970,5.985], "stemEx":[11,1,5.965,5.980],
  "tappet":[19,0,30.970,30.980], "camJournal":[24,0,24.96,24.98],
  "bore":[28,0,87.440,87.590], "skirt":[29,0,87.465,87.495],
  "pistonFit":[30,1,0.025,0.045],
  "groove1":[31,0,0.04,0.08], "groove2":[31,1,0.03,0.07], "groove3":[31,2,0.02,0.06],
  "gap1":[32,1,0.14,0.24], "gap2":[32,3,0.34,0.44], "gap3":[32,4,0.15,0.40],
  "pistonBoss":[33,0,22.504,22.508], "smallEnd":[34,0,22.510,22.521],
  "wristPin":[35,0,22.495,22.500], "bossFit":[36,0,0.004,0.013],
  "smallEndFit":[37,0,0.010,0.026], "centres":[40,0,150.65,150.75],
  "bigEndSide":[41,0,0.14,0.36], "bigEndOil":[42,1,0.027,0.051],
  "bigEndShell":[43,1,1.495,1.519], "mainJournal":[46,0,51.980,52.000],
  "crankPin":[48,1,51.980,52.000], "mainOil":[50,0,0.016,0.039],
  "mainUpper":[51,0,2.501,2.522], "mainLower":[52,0,2.501,2.529]
}
const nominalBore = 87.5, nominalStroke = 94 // Mazda Canada, 2013 Mazdaspeed3, p.5
const epsilon = 0.0001 // Float32 storage and trig roundoff only
const readings = {}
function test(key,value,where) {
  const [,,lo,hi] = spec[key]
  assert(value >= lo-epsilon && value <= hi+epsilon, where+' '+key+' = '+value+' outside '+lo+'..'+hi)
  ;(readings[key] ??= []).push(value)
  return value
}
function equal(value,target,label) {
  assert(Math.abs(value-target) <= epsilon,label+' measured '+value+' expected '+target)
}
function vertices(id,meshIndex) {
  const g = models[parts[id].file].getObjectByName(id)
  assert(g && g.children[meshIndex], id+' missing surface '+meshIndex)
  const geom = g.children[meshIndex].geometry
  const p = geom.attributes.position
  return Array.from(new Set(geom.index.array), i=>[p.getX(i)*100,p.getY(i)*100,p.getZ(i)*100])
}
const byNumber = (a,b)=>a-b
function extent(v) {
  assert(v.length>0)
  const lo=Math.min(...v), hi=Math.max(...v)
  return {lo,hi,mid:(lo+hi)/2,span:hi-lo}
}
const axis=(pts,d)=>extent(pts.map(p=>p[d]))
const centre=pts=>[0,1,2].map(d=>axis(pts,d).mid)
const radiusX=(p,q)=>Math.hypot(p[1]-q[1],p[2]-q[2])
const radiusY=(p,q)=>Math.hypot(p[0]-q[0],p[2]-q[2])
function levels(pts,coord) {
  const dict=new Map()
  for(const p of pts) {
    const k=Math.round(p[coord]*1000)
    if(!dict.has(k))dict.set(k,[])
    dict.get(k).push(p)
  }
  return [...dict.values()].sort((a,b)=>a[0][coord]-b[0][coord])
}
// A journal has two rims perpendicular to X. Omit the smaller bolt circles,
// nose and flange. Include both end planes of every selected journal.
function journals(pts,minPoints,count,key) {
  const planes=levels(pts,0).filter(row=>row.length>=minPoints)
  assert.equal(planes.length,2*count,key+' planes')
  return Array.from({length:count},(_,i)=>{
    const pair=planes.slice(i*2,i*2+2)
    const c=centre(pair.flat())
    const diameter=axis(pair.flat(),1).span
    for(const row of pair) {
      equal(axis(row,2).span,diameter,key+' Z')
      equal(axis(row,1).span,diameter,key+' Y')
      for(const p of row) {
        const r=radiusX(p,c)
        if(r>epsilon)equal(2*r,diameter,key+' rim')
      }
    }
    test(key==='camJournal'?key:i%2?'crankPin':'mainJournal',diameter,key+' '+i)
    return {c,diameter}
  })
}
// Minimum radius at each flat edge of a circular bore. This must clear the
// shaft's circumscribed circle even at the worst relative angular position.
function clears(pts,center,shaft,label) {
  const inner=Math.min(...pts.map(p=>radiusX(p,center)))
  const angles=[...new Set(pts.filter(p=>Math.abs(radiusX(p,center)-inner)<epsilon)
    .map(p=>Math.atan2(p[2]-center[2],p[1]-center[1])))].sort(byNumber)
  const steps=angles.map((a,i)=>(angles[i+1]??angles[0]+2*Math.PI)-a)
  assert(inner*Math.cos(Math.max(...steps)/2) > shaft/2,label+' polygon interference')
}
const cranks=journals(vertices('crankshaft',0),250,9,'crank')
const webs=vertices('crankshaft',1)
const pivot=cranks[0].c
// Locate only the machined bore material. Recover the bore diameters from
// the actual rims and compare the closest polygon edges to the swept skirt.
const block=models[parts.block.file].getObjectByName('block')
const wallIndex=block.children.findIndex(m=>m.material.color.getHexString()==='9b9b97')
const wall=vertices('block',wallIndex)
const bores=[]
function cylinder(n,axisPoint,skirtOD) {
  const label='bore '+n
  const pts=wall.filter(p=>radiusY(p,axisPoint)<nominalBore*.6)
  const rims=levels(pts,1)
  assert.equal(rims.length,2,label+' upper/lower rims')
  const width=axis(pts,0).span
  test('bore',width,label)
  equal(width,nominalBore,label+' design diameter')
  let minRad=Infinity, ringProjection=0
  const ringId='rings'+n
  const ringMesh=models[parts[ringId].file].getObjectByName(ringId).children
    .flatMap((_,index)=>vertices(ringId,index))
  for(const row of rims){
    const center=centre(row)
    equal(radiusY(center,axisPoint),0,label+' alignment')
    equal(axis(row,2).span,width,label+' depth across Z')
    equal(axis(row,0).span,width,label+' width across X')
    for(const p of row)equal(2*radiusY(p,center),width,label+' cylindrical surface')
    const angle=p=>Math.atan2(p[2]-center[2],p[0]-center[0])
    const sorted=row.slice().sort((a,b)=>angle(a)-angle(b))
    for(let i=0;i<sorted.length;i++){
      const a=sorted[i],b=sorted[(i+1)%sorted.length]
      const dx=b[0]-a[0],dz=b[2]-a[2]
      const d=Math.hypot(dx,dz)
      if(d<epsilon)continue
      // Ring and wall share angular samples. Every ring vertex must
      // stay on the inner side of every flat at both ends of the bore.
      // The polygon deviation is diagnostic, never a clearance allowance.
      for(const q of ringMesh)
        ringProjection=Math.max(ringProjection,((q[0]-a[0])*dz-(q[2]-a[2])*dx)/d)
      const t=Math.max(0,Math.min(1,((axisPoint[0]-a[0])*dx+(axisPoint[2]-a[2])*dz)/(dx*dx+dz*dz)))
      minRad=Math.min(minRad,radiusY([a[0]+t*dx,0,a[2]+t*dz],axisPoint))
    }
  }
  const space=minRad-skirtOD/2
  assert(space>epsilon,label+' skirt interferes with the projected bore polygon')
  test('pistonFit',width-skirtOD,label)
  assert(ringProjection<=epsilon,label+' ring projects through the bore by '+ringProjection+' mm')
  return {space, ringProjection, wallHeight:axis(pts,1), faceting:width/2-minRad}
}
for(let i=0;i<5;i++){
  const {c,diameter}=cranks[2*i]
  equal(radiusX(c,pivot),0,'main axis')
  const id='mainBearing'+(i+1)
  const shells=[vertices(id,0),vertices(id,1)]
  clears(shells.flat(),c,diameter,id)
  for(const half of shells){
    equal(axis(half,0).mid,c[0],id+' axial alignment')
    const radial=extent(half.map(p=>radiusX(p,c)))
    test(axis(half,1).mid>c[1]?'mainUpper':'mainLower',radial.span,id)
    test('mainOil',2*radial.lo-diameter,id)
  }
}
function measureRings(n,centrePin){
  const rings=vertices('rings'+n,0)
  const piston=vertices('piston'+n,0)
  const walls=levels(piston.filter(p=>Math.abs(radiusY(p,centrePin)-39.7)<.1),1).reverse()
  const rails=levels(rings.filter(p=>radiusY(p,centrePin)>43),1).reverse()
  assert.equal(walls.length,6,'groove shoulders')
  assert.equal(rails.length,8,'split ring end surfaces')
  for(let i=0;i<4;i++){
    const pack=Math.min(i,2)
    const upper=axis(walls[2*pack],1).mid, lower=axis(walls[2*pack+1],1).mid
    const top=axis(rails[2*i],1).mid, bottom=axis(rails[2*i+1],1).mid
    assert(top<upper && bottom>lower,'ring outside groove '+n)
    if(i!==3){
      const base=axis(rails[i===2?7:2*i+1],1).mid
      test('groove'+(pack+1),upper-lower-(top-base),'piston '+n)
    }
    // The split is the shortest non-zero chord around the outer edge of
    // the tessellated compression ring or oil rail.
    for(const edge of rails.slice(2*i,2*i+2)){
      const unique=new Map()
      for(const p of edge) {
        equal(2*radiusY(p,centrePin),nominalBore,'installed ring OD')
        unique.set(p[0]+' '+p[2],p)
      }
      const angle=p=>Math.atan2(p[2]-centrePin[2],p[0]-centrePin[0])
      const pts=[...unique.values()].sort((a,b)=>angle(a)-angle(b))
      const gaps=pts.map((p,j)=>radiusY(p,pts[(j+1)%pts.length]))
      test('gap'+(pack+1),Math.min(...gaps),'piston '+n)
    }
  }
}
for(let n=1;n<=4;n++){
  const {c,diameter}=cranks[n*2-1], id='rod'+n, cap='bigEnd'+n
  equal(2*radiusX(c,pivot),nominalStroke,id+' throw')
  const pin=vertices('pin'+n,0), p=centre(pin)
  const od=test('wristPin',axis(pin,1).span,id)
  equal(axis(pin,2).span,od,id+' pin OD')
  const small=vertices(id,3), bush=centre(small)
  equal(Math.hypot(...bush.map((v,j)=>v-p[j])),0,id+' small end to pin')
  equal(c[0],p[0],id+' axial position')
  test('centres',radiusX(bush,c),id)
  const inner=test('smallEnd',2*Math.min(...small.map(v=>radiusX(v,bush))),id)
  clears(small,bush,od,id+' small end')
  test('smallEndFit',inner-od,id)
  const bosses=vertices('piston'+n,2)
  for(const sign of [-1,1]){
    const boss=bosses.filter(v=>sign*(v[0]-p[0])>0 && radiusX(v,p)<17)
    const hole=test('pistonBoss',2*Math.min(...boss.map(v=>radiusX(v,p))),id)
    test('bossFit',hole-od,id)
    clears(boss,p,od,id+' piston boss')
  }
  const skirt=vertices('piston'+n,1)
  const skirtOD=test('skirt',2*Math.max(...skirt.map(v=>radiusY(v,p))),id)
  const measured=cylinder(n,p,skirtOD)
  measureRings(n,p)
  const shell=[]
  for(const k of [id,cap]){
    const pts=vertices(k,0).filter(v=>radiusX(v,c)<28)
    const radial=extent(pts.map(v=>radiusX(v,c)))
    test('bigEndShell',radial.span,k)
    test('bigEndOil',2*radial.lo-diameter,k)
    shell.push(...pts)
  }
  clears(shell,c,diameter,id+' big end')
  const cheeks=webs.filter(v=>radiusX(v,c)>27&&radiusX(v,c)<33)
  const webRoom=Math.min(...cheeks.filter(v=>v[0]>c[0]).map(v=>v[0]))-
    Math.max(...cheeks.filter(v=>v[0]<c[0]).map(v=>v[0]))
  for(const k of [id,cap]){
    const body=vertices(k,1).filter(v=>radiusX(v,c)>27 && radiusX(v,c)<34)
    const axial=axis(body,0)
    equal(axial.mid,c[0],k+' rod alignment')
    test('bigEndSide',webRoom-axial.span,k)
  }
  const ringHeight=axis(vertices('rings'+n,0),1)
  bores.push({n,p,c,measured,ringHeight,travel:[]})
}

const springObservations=[]
for(const side of ['in','ex']){
  // Separate the five machined journals from the timing gear at the nose.
  const journalsOnly=vertices('cam'+side,1).filter(p=>p[0]>-320)
  const cam=journals(journalsOnly,96,5,'camJournal')
  for(const j of cam)equal(radiusX(j.c,cam[0].c),0,'cam journal alignment')
  for(let n=1;n<=8;n++){
    // The stems and tappets are inclined in the YZ plane. X spans a diameter.
    const stem='valve'+side+n, tappet='tappet'+side+n
    const shaft=vertices(stem,0), head=vertices(stem,1)
    // Recover the installed axis independently from the two flat stem ends.
    // Measure L along that axis. The spring and tappet are separate surfaces.
    const mid=axis(shaft,1).mid
    const base=centre(shaft.filter(p=>p[1]<mid)), tip=centre(shaft.filter(p=>p[1]>mid))
    const dir=tip.map((x,j)=>x-base[j]), length=Math.hypot(...dir)
    const projected=p=>p.reduce((sum,v,j)=>sum+(v-base[j])*dir[j],0)/length
    equal(extent(shaft.map(projected)).span,length,stem+' plane alignment')
    const L=extent([...shaft,...head].map(projected)).span
    test(side==='in'?'valveIn':'valveEx',L,stem)
    test(side==='in'?'stemIn':'stemEx',axis(shaft,0).span,stem)
    const follower=vertices(tappet,0)
    test('tappet',axis(follower,0).span,tappet)
    const coil=extent(vertices(stem,2).map(projected))
    // The separation of these projected intervals supplies a separating
    // plane for every triangle, independent of the coil's winding angle.
    const gap=extent(follower.map(projected)).lo-coil.hi
    assert(gap>epsilon,stem+' spring and tappet projections overlap by '+(-gap)+' mm')
    springObservations.push({stem,span:coil.span,gap})
  }
}
// Apply the browser's moving-pivot transforms to the measured mesh centres.
// Keep the main bearing shells fixed. Check the entire 360-degree crank cycle.
for(let deg=0;deg<=360;deg++){
  const poses=new Map(stroke(deg*Math.PI/180).map(([k,...data])=>[k,data]))
  const move=(k,pt)=>{
    const [y0,z0,y,z,t]=poses.get(k), dy=pt[1]-100*y0,dz=pt[2]-100*z0
    return [pt[0],100*y+dy*Math.cos(t)-dz*Math.sin(t),100*z+dy*Math.sin(t)+dz*Math.cos(t)]
  }
  for(const [id] of poses)assert(!id.startsWith('mainBearing'),'main bearing rotated')
  for(const {n,p,c,travel} of bores){
    const big=move('crankshaft',c)
    const small=move('pin'+n,p)
    equal(small[2],p[2],'pin travel plane')
    for(const id of ['piston','rings'])equal(radiusX(move(id+n,p),small),0,id+' axis')
    for(const id of ['rod','bigEnd']){
      equal(radiusX(move(id+n,c),big),0,id+' big end tracking')
      equal(radiusX(move(id+n,p),small),0,id+' small end tracking')
    }
    travel.push(small[1])
  }
}
for(const {n,p,travel,measured,ringHeight} of bores) {
  const motion=extent(travel)
  equal(motion.span,nominalStroke,'measured stroke')
  assert(motion.lo-p[1]+ringHeight.lo > measured.wallHeight.lo,'ring below bore '+n)
  assert(motion.hi-p[1]+ringHeight.hi < measured.wallHeight.hi,'ring above bore '+n)
}
assert.equal(bores.length,4)

assert.deepEqual(Object.keys(spec).sort(),Object.keys(readings).sort())
// Static assembly only. Pair triangle footprints before comparing their Y
// extents. A single bounding box for the entire shroud includes lower tabs
// that sit outside the sprockets. Cap the reported lower bound at 10 mm.
const group=id=>models[parts[id].file].getObjectByName(id)
function faceBounds(obj,keep) {
  const boxes=[]
  for(const mesh of obj.children) {
    const {index:{array:idx},attributes:{position:p}}=mesh.geometry
    for(let i=0;i<idx.length;i+=3) {
      const a=idx[i],b=idx[i+1],c=idx[i+2]
      const y0=Math.min(p.getY(a),p.getY(b),p.getY(c))*100
      const y1=Math.max(p.getY(a),p.getY(b),p.getY(c))*100
      if(!keep(y0,y1))continue
      boxes.push({y0,y1,x0:Math.min(p.getX(a),p.getX(b),p.getX(c)),
        x1:Math.max(p.getX(a),p.getX(b),p.getX(c)),
        z0:Math.min(p.getZ(a),p.getZ(b),p.getZ(c)),z1:Math.max(p.getZ(a),p.getZ(b),p.getZ(c))})
    }
  }
  return boxes
}
function shroudSeparation(id){
  const upper=group('shroud'), lower=group(id), limit=10
  const minY=new T.Box3().setFromObject(upper).min.y*100
  const maxY=new T.Box3().setFromObject(lower).max.y*100
  const highFaces=faceBounds(upper,y0=>y0<=maxY+limit)
  const lowFaces=faceBounds(lower,(_,y1)=>y1>=minY-limit)
  let margin=limit
  for(const a of highFaces)for(const b of lowFaces) {
    if(a.y0-b.y1>=margin || a.x1<b.x0 || b.x1<a.x0 || a.z1<b.z0 || b.z1<a.z0)continue
    margin=a.y0-b.y1
  }
  assert(margin>epsilon,id+' and shroud triangle envelopes overlap by '+(-margin)+' mm')
  return margin
}
const shroudGaps=['camin','camex','timingChain'].map(id=>[id,shroudSeparation(id)])
if(process.argv.includes('--values')){
  for(const [id,gap] of shroudGaps)console.log('Static shroud vertical margin',id,gap.toFixed(5),'mm')
  for(const {n,measured} of bores) console.log('Bore',n,'minimum radial skirt gap',
    measured.space.toFixed(6),'bore polygon deviation',measured.faceting.toFixed(6),'ring projection',measured.ringProjection.toFixed(6))
  for(const key of ['span','gap']){
    const {lo,hi}=extent(springObservations.map(obs=>obs[key]))
    console.log('Spring '+key+' (mesh only)',springObservations.length,lo.toFixed(5),hi.toFixed(5))
  }
  for(const [key,values] of Object.entries(readings)){
    const {lo,hi}=extent(values)
    console.log(key,values.length,lo.toFixed(5),hi.toFixed(5))
  }
}
console.log('BL rotating assembly, valve lengths and diameters · '+Object.keys(readings).length+
  ' selected A13 intervals, four cylinders, 361 poses. Measured bore and skirt meshes.')
