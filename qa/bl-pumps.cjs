// Inspect the individual fittings before the viewer combines them by material.
const path=require("node:path"),fs=require("node:fs"),assert=require("node:assert/strict")
const es=require(path.resolve("node_modules/esbuild"))
async function test(){
 const js=(await es.build({
  stdin:{resolveDir:process.cwd(),contents:"export * from './src/bl/exportData.js'; export { raw } from './src/bl/kit.js'; export { MeshBVH } from './src/lib/three-mesh-bvh.module.js'"},
  alias:{three:path.resolve('src/lib/three.module.min.js')},platform:'node',format:'cjs',bundle:true,write:false,
  plugins:[{name:"measure",setup(build){
   build.onLoad({filter:/\/bl\/family\.js$/},()=>({contents:''}))
   build.onLoad({filter:/\/bl\/kit\.js$/},({path})=>({contents:"export const raw={};\n"+fs.readFileSync(path,'utf8').replace("const materials=pending.get(g)","if(['aprons','bl14','ps','psPressure','psReturn','wire_sys11','wire_sysWashB'].includes(g.name)||g.name.startsWith('wash'))(raw[g.name]??=[]).push({geometry:geo,material:m});const materials=pending.get(g)")}))
  }}]
 })).outputFiles[0].text
const bundle={};Function('module',js)(bundle)
const {T,MeshBVH,parts,models,strands}=bundle.exports
const crossing=require(path.resolve('qa/bl-triangles.cjs'))(T)
const transform=new T.Matrix4(), group=id=>models[parts[id].file].getObjectByName(id)
const box=m=>m.geometry.boundingBox??(m.geometry.computeBoundingBox(),m.geometry.boundingBox)
const tree=m=>m.geometry.boundsTree??=new MeshBVH(m.geometry,{maxLeafSize:12})
function hit(a,b){
 if(!box(a).intersectsBox(box(b)))return null
 const bounds=new T.Box3()
 tree(a).bvhcast(tree(b),transform,{intersectsTriangles(t,u){crossing(t,u,bounds);return false}})
 if(bounds.isEmpty())return null
 return [...bounds.min,...bounds.max].map(x=>+(x*100).toFixed(2)).join(' ')
}
const stock=c=>Object.keys(parts).filter(id=> (c==='bl'?!parts[id].vehicle:parts[id].vehicle===c)
 &&!parts[id].alternative&&!(parts[id].serviceDetail&&parts[id].spare)&&!['ref2010','filter','downpipe'].includes(id))


 const {raw}=bundle.exports
 const V=p=>new T.Vector3(...p)
 const center=m=>box(m).getCenter(new T.Vector3()).toArray().map(x=>+x.toFixed(3))
 const by=(id,k)=>raw[id].filter(m=>m.geometry.type===k)
 const neighbors=m=>stock('bl').filter(k=>!['ps','psPressure','psReturn'].includes(k)&&group(k).children.some(b=>hit(m,b)))
 const contact=(a,b)=>a.some(m=>b.some(n=>hit(m,n)))
 const assertJoin=(a,b,label)=>assert(contact(a,b),'Disconnected '+label)

 const one=(arr,label)=>{assert.equal(arr.length,1,label+' count');return arr[0]}
 const role=(type,color)=>raw.ps.filter(m=>m.geometry.type===type&&m.material.color.getHexString()===color)
 const near=(ms,p,r)=>ms.filter(m=>V(center(m)).distanceTo(V(p))<r)
 const hose=one(role('TubeGeometry','191c1f'),'return hose')
 const suction=one(role('TubeGeometry','181a1e'),'pump suction hose')
 const rigid=one(by('psReturn','TubeGeometry'),'rigid return')
 const pressure=one(by('psPressure','TubeGeometry'),'pressure')
 const pump=one(near(role('CylinderGeometry','181a1e'),[-5.041,4.42,3.817],.05),'pump unit')
 const cast=one(near(role('CylinderGeometry','95948e'),[-5.041,3.925,3.817],.05),'cast port')
 const tank=one(role('RoundedBoxGeometry','799491'),'sub tank')
 const motor=one(near(role('CylinderGeometry','51535a'),[-5.041,3.553,3.817],.05),'lower motor')
 const nipple=one(near(role('CylinderGeometry','51535a'),[-5.607,4.507,3.817],.05),'return nipple')
 const lipTop=near(role('BufferGeometry','191c1f'),[-5.671,4.507,3.817],.05)
 const lipBottom=near(role('BufferGeometry','191c1f'),[-4.982,2.824,2.849],.05)
 const clampTop=near(role('BufferGeometry','a2a4a4'),[-5.697,4.507,3.817],.05)
 const clampBottom=near(role('BufferGeometry','a2a4a4'),[-5.007,2.824,2.849],.05)
 const pressureBolt=near(role('BufferGeometry','51535a'),[-4.394,3.921,3.817],.12)
 const eye=by('psPressure','BufferGeometry')
 const washers=near(role('BufferGeometry','a2a4a4'),[-4.388,3.921,3.817],.09)
 const head=one(near(role('CylinderGeometry','a2a4a4'),[-4.266,3.921,3.817],.05),'pressure bolt head')
 const shoulder=one(near(role('CylinderGeometry','a2a4a4'),[-4.502,3.921,3.817],.05),'pump fitting')
 const returns=[nipple,hose,...lipTop,...lipBottom,...clampTop,...clampBottom]
 const inlet=[...pressureBolt,head,shoulder,...washers]
 for(const r of [lipTop,lipBottom,clampTop,clampBottom,pressureBolt,eye])assert.equal(r.length,4,'annular surface count')
 assert.equal(washers.length,8,'two pressure washers')
 assertJoin([suction],[pump],'suction to pump')
 assertJoin([suction],[tank],'suction to reservoir')
 const bands=near(role('TorusGeometry','babbb8'),[-5.403,4.949,3.847],.12).concat(near(role('TorusGeometry','babbb8'),[-5.234,5.523,3.895],.11))
 const tabs=near(role('RoundedBoxGeometry','51535a'),[-5.514,4.949,3.847],.05).concat(near(role('RoundedBoxGeometry','51535a'),[-5.345,5.523,3.895],.05))
 assert.equal(bands.length,4)
 assert.equal(tabs.length,2)
 for(const b of bands) {
   assertJoin([suction],[b],'suction clamp to rubber')
   assertJoin([b],tabs,'suction clamp to tab')
 }
 for(const m of [suction,...bands,...tabs])assert.deepEqual(neighbors(m),[],'unintended suction contact '+center(m))
 assertJoin([pump],[nipple],'side nipple to pump')
 assertJoin([nipple],lipTop,'side nipple to hose lip')
 assertJoin([hose],lipTop,'upper lip to return hose')
 assertJoin([hose],lipBottom,'lower lip to return hose')
 assertJoin([hose],clampTop,'return hose to pump clamp')
 assertJoin([hose],clampBottom,'return hose to pipe clamp')
 assertJoin([rigid],lipBottom,'return pipe to hose lip')
 assertJoin([pressure],eye,'pressure pipe to banjo')
 assertJoin(pressureBolt,eye,'banjo to bolt')
 assertJoin(pressureBolt,[head],'bolt to head')
 assertJoin(pressureBolt,[shoulder],'bolt to shoulder')
 assertJoin([cast],[shoulder],'shoulder to pump outlet')
 for(let i of [-1,1]){
   const w=washers.filter(m=>(center(m)[0]+4.388)*i>0)
   assert.equal(w.length,4)
   assertJoin(w,eye,'washer to eye')
   assertJoin(w,i>0?[head]:[shoulder],'washer to bearing face')
 }
 for(const [id,pipe] of [['psReturn',rigid],['psPressure',pressure]]){
   assertJoin([pipe],group('rack').children,id+' to rack')
   assert.deepEqual(neighbors(pipe),['rack'],id+' rigid pipe contacts')
 }
 assert(!contact([rigid,pressure,...returns,...inlet],[motor]),'lower motor case contacted')
 assert(!contact([pressure,...inlet],[rigid,...returns]),'pressure and return crossed')
 const newParts=raw.ps.filter((m,i)=>i>=raw.ps.indexOf(nipple))
 for(const m of newParts)assert.deepEqual(neighbors(m),[],'unintended EHPAS contact '+center(m))
 const rows=['psPressure','psReturn'].map(id=>[id,stock('bl').filter(k=>k!==id&&contact(group(k).children,group(id).children))])
 for(const [,v] of rows)assert.deepEqual(v.slice().sort(),['ps','rack'])
 // Check both positions on 0919-203 at the plug, independently of the
 // assembly-level intersections. Coordinates are in 100 mm scene units.
 const contacts=raw.washPlug.filter(m=>m.geometry.type==='TorusGeometry')
 assert.equal(contacts.length,2)
 for(const [key,z] of [['wire_sys11',4.732],['wire_sysWashB',4.654]]){
   const seat=one(near(contacts,[-7.246,3.967,z],.001),key+' terminal')
   assert(V(strands[key].at(-1)).distanceTo(V(center(seat)))<.001,key+' seat')
   assertJoin([seat],raw[key],key+' terminal ring')
   assert(!contact(contacts.filter(x=>x!==seat),raw[key]),key+' crosses adjacent ring')
 }
 const outlets=by('washPump','CylinderGeometry')
 for(const [id,z] of [['washFA',4.554],['washRA',4.974]]){
   const port=one(near(outlets,[-7.249,id==='washFA'?3.491:3.521,z],.002),id+' nipple')
   assertJoin([port],by(id,'TubeGeometry'),id+' pump end')
 }
 // ESI am3zzw00011656. Two bolts and a nut on a projecting stud.
 // Test the individual mounting faces, not just tank-to-body overlap.
 const cyls=by('washer','CylinderGeometry')
 const hexes=cyls.filter(m=>m.geometry.parameters.radialSegments===6)
 const ears=by('washer','RoundedBoxGeometry').filter(m=>m.material.color.getHexString()==='b4c6c5')
 const shell=one(by('washer','BufferGeometry'),'moulded tank')
 const fixings=[
  ['upper bolt',[-5.977,6.126,4.331],1,'bl14'],
  ['side nut',[-6.781,5.419,4.481],0,'aprons'],
  ['front bolt',[-6.478,4.612,6.163],0,'bl18']
 ]
 const touches=(ms,id)=>contact(ms,group(id).children)
 const external=ms=>stock('bl').filter(k=>k!=='washer'&&touches(ms,k))
 // Check the bottle independently. Its ears must meet the panels,
 // while the moulding and filler tube must clear them.
 const {index,attributes:{position}}=shell.geometry
 const edges=new Map(),point=i=>new T.Vector3().fromBufferAttribute(position,i)
 for(let i=0;i<index.count;i+=3){
   const tri=[0,1,2].map(j=>index.getX(i+j))
   assert(new T.Triangle(...tri.map(point)).getArea()>0,'collapsed bottle face')
   for(const [j,a] of tri.entries()){
     const b=tri[(j+1)%3],key=a<b?a+':'+b:b+':'+a
     const edge=edges.get(key)||[0,0]
     edge[a<b?0:1]++
     edges.set(key,edge)
   }
 }
 for(const edge of edges.values())assert.deepEqual(edge,[1,1],'open or reversed bottle seam')
 const carrier=[[-6.634,5.583,4.481],[-6.512,5.763,4.481],[-6.385,5.901,4.481]].map(p=>one(near(raw.aprons,p,.006),'carrier section'))
 assertJoin([carrier[0]],[carrier[1]],'drop to bridge')
 assertJoin([carrier[1]],[carrier[2]],'bridge to flange')
 assert(touches([carrier[2]],'bl14'),'bracket to right apron')
 const neck=one(by('washer','TubeGeometry').filter(m=>m.geometry.parameters.radius>.1),'washer neck')
 const cap=one(cyls.filter(m=>m.geometry.parameters.radiusTop===.331),'filler cap')
 assert.deepEqual(external([shell]),['washSeal'],'bottle wall contacts')
 assert.deepEqual(external([neck]),['washStay'],'neck contacts')
 assertJoin([neck],[cap],'neck to cap')
 assertJoin([neck],[shell],'neck to tank')
 assert(!contact([neck],[...ears,...cyls.filter(m=>m!==cap)]),'neck hits a mounting')
 const clearances={}
 for (const [id,mesh] of [['bottle',shell],['neck',neck]])for (const panel of ['aprons','bl14','bl18']){
   const gap=Math.min(...group(panel).children.map(m=>{
     tree(m)
     return tree(mesh).closestPointToGeometry(m.geometry,transform).distance*100
   }))
   assert(Number.isFinite(gap)&&gap>0,id+' intersects '+panel)
   clearances[id+'/'+panel]=+gap.toFixed(3)
 }
 console.log('BL washer static gaps (model mm)',clearances)
 // 5HB item 14, am3uub00000068. Check only the RH pressing. The
 // opposite side shares this part ID and carries different equipment.
 const rh=raw.bl14.filter(m=>box(m).max.x<0)
 const faces=rh.filter(m=>m.geometry.type==='BufferGeometry')
 const rolls=rh.filter(m=>m.geometry.type==='TubeGeometry')
 assert.equal(faces.length,7)
 assert.equal(rolls.length,2)
 for(const [i,roll] of rolls.entries()){
   const lip=i===0?0:faces.length-1
   assertJoin([roll],[faces[lip]],'RH apron edge')
   assert(!contact([roll],faces.filter((m,j)=>j!==lip)),'RH apron seam folds through its web')
 }
 const apronGaps={}
 for(const id of ['ps','coolant']){
   assert(!touches(rh,id),'RH apron hits '+id)
   let gap=Infinity
   for(const m of rh)for(const b of group(id).children){
     if(box(m).clone().expandByScalar(gap).intersectsBox(box(b))){
       tree(b)
       const near=tree(m).closestPointToGeometry(b.geometry,transform,{},null,0,gap)
       if(near)gap=Math.min(gap,near.distance)
     }
   }
   assert(Number.isFinite(gap)&&gap>0,'RH apron clearance to '+id)
   apronGaps[id]=+(100*gap).toFixed(3)
 }
 assert.deepEqual(stock('bl').filter(k=>parts[k].file==='electro'&&touches(rh,k)),[],'RH apron wiring contact')
 console.log('BL RH apron static gaps (model mm)',apronGaps)
 assert.equal(hexes.length,fixings.length)
 for(const [label,p,axis,seat] of fixings){
   const hex=one(near(hexes,p,.005),label)
   const mates=cyls.filter(m=>m!==hex&&hit(m,hex))
   const stem=one(mates.filter(m=>m.geometry.parameters.height>.2),label+' shank')
   const flange=one(mates.filter(m=>m.geometry.parameters.radiusTop>.08),label+' flange')
   const tab=one(ears.filter(m=>hit(m,stem)&&hit(m,flange)),label+' ear')
   const outward=(m)=>axis===0?-box(m).min.x:box(m).max.y
   assert.equal(outward(stem)>outward(hex),label==='side nut',label+' exposed stud')
   assert(touches([stem],seat)&&touches([tab],seat),label+' body attachment')
   if(seat==='aprons'){
    assertJoin([stem],[carrier[0]],'stud to bracket')
    assertJoin([tab],[carrier[0]],'outboard ear to bracket')
   }
   assertJoin([shell],[tab,...ears.filter(m=>m!==tab&&hit(m,tab))],label+' ear to tank')
   assert(!contact([shell],[hex,stem,flange]),label+' intrudes into tank')
   assert.deepEqual(external([hex,flange]),[],label+' obstructed head')
   assert.deepEqual(external([stem,tab]).filter(k=>!['aprons','bl14','bl18'].includes(k)),[],label+' obstruction')
 }
 const lug=one(by('washer','ExtrudeGeometry'),'pierced lug')
 assertJoin([lug],[shell],'lug to tank')
 assert.deepEqual(external([lug]),[],'lug obstruction')
 // Service joint pipes. Both hose skins must meet the same sleeve.
 for(const [a,b] of [['washFA','washFB'],['washRA','washRB'],['washRB','washRC']]){
   const sleeve=one(by(a,'CylinderGeometry').filter(m=>m.material.color.getHexString()==='b4c6c5'),a+' sleeve')
   for(const id of [a,b])assertJoin([sleeve],by(id,'TubeGeometry'),a+' sleeve to '+id)
 }
 // The terminal LH jet has a single lower inlet (am3uuw00004520).
 const hoseD=by('washFD','TubeGeometry')
 const end=one(by('washJetL','CylinderGeometry').filter(m=>contact([m],hoseD)),'LH nozzle seat')
 assert(box(end).max.x-box(end).min.x<.09,'LH nozzle has an unused lateral branch')
 assertJoin(by('washJetR','CylinderGeometry'),hoseD,'RH nozzle to hose D')
 assert.deepEqual(stock('bl').filter(k=>k!=='washFD'&&touches(hoseD,k)).sort(),['washJetL','washJetR'])
 assert.deepEqual(neighbors(suction),[],'Suction line obstruction')
 console.log({lines:rows,stock:stock('bl').length,activeSuctionNeighbors:neighbors(suction),newFittings:newParts.length,newFittingInterference:0,washerFasteners:hexes.length})

}
test().catch(e=>{console.error(e);process.exitCode=1})
