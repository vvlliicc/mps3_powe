const {parts,models,gen1Pose,circuits,eu,datum,bareIds,plates,doc,control,mapColor,pcmFace,pcmVariant,terminals,coolingLinks,grounds,strands,checked,catalog}=require('./check.cjs')
const fs=require('fs'),path=require('path'),validator=require('gltf-validator')
const {linkBLDrawings,mazda}=require('./check.cjs')
const {drawings}=JSON.parse(require('node:child_process').execFileSync('python3',['qa/registers.py','--bundle'],{encoding:'utf8',maxBuffer:4*1024*1024}))
linkBLDrawings(parts,drawings,mazda)
const dir='dist/Models'
fs.mkdirSync(dir,{recursive:true})
const align=n=>(n+3)&~3
async function exportModel(filename,accept){
 const root={asset:{version:'2.0',generator:filename.endsWith('_BK')||filename.endsWith('_GG')?'MPS UA Garage':'Mazda 3 MPS BL · Garage 5HB'},scene:0,scenes:[{name:filename,nodes:[]}],nodes:[],meshes:[],materials:[],accessors:[],bufferViews:[],buffers:[{byteLength:0}]}
 const chunks=[],cache=new Map(),groups={}
 let n=0
 function data(a,target,type,min,max){
  const count=a.length/(type==='VEC3'?3:type==='VEC4'?4:1),buf=Buffer.from(a.buffer,a.byteOffset,a.byteLength)
  const bufferView=root.bufferViews.push({buffer:0,byteOffset:n,byteLength:buf.length,target})-1
  chunks.push(buf,Buffer.alloc(align(buf.length)-buf.length));n+=align(buf.length)
  return root.accessors.push({bufferView,componentType:a instanceof Float32Array?5126:a instanceof Uint16Array?5123:5125,count,type,min,max})-1
 }
 function material(m){
  if(cache.has(m))return cache.get(m)
  const co=[m.color.r,m.color.g,m.color.b,m.opacity].map(q=>Math.max(0,Math.min(q,1)))
  const record={pbrMetallicRoughness:{baseColorFactor:co,metallicFactor:m.metalness,roughnessFactor:m.roughness},doubleSided:true}
  if(m.transparent)record.alphaMode='BLEND'
  if(m.clearcoat>0){
   root.extensionsUsed=['KHR_materials_clearcoat']
   record.extensions={KHR_materials_clearcoat:{clearcoatFactor:m.clearcoat,clearcoatRoughnessFactor:m.clearcoatRoughness}}
  }
  if(m.emissiveIntensity>0&&m.emissive?.getHex()){
   record.emissiveFactor=m.emissive.toArray().map(n=>Math.min(1,n*m.emissiveIntensity))
  }
  const i=root.materials.push(record)-1;cache.set(m,i);return i
 }
 function primitive(o){
  const geo=o.geometry,pos=geo.attributes.position.array,normal=geo.attributes.normal.array.slice()
  const lo=[Infinity,Infinity,Infinity],hi=lo.map(x=>-x)
  for(let i=0;i<pos.length;i+=3){
   const len=Math.hypot(normal[i],normal[i+1],normal[i+2])
   for(let a=0;a<3;a++){
    lo[a]=Math.min(lo[a],pos[i+a]);hi[a]=Math.max(hi[a],pos[i+a])
    normal[i+a]=len?normal[i+a]/len:Number(a===1)
   }
  }
  return {attributes:{POSITION:data(pos,34962,'VEC3',lo,hi),NORMAL:data(normal,34962,'VEC3')},indices:data(geo.index.array,34963,'SCALAR'),material:material(o.material)}
 }
 const sectionNodes=new Map()
 let engineCar
 for(let [id,p] of Object.entries(parts)){
  if(!accept(id,p))continue
  let k=p.system&&p.vehicle?p.system:bareIds.includes(id)?'BIW':p.file
  if(!groups[k]){
   groups[k]={name:k,children:[],scale:[.1,.1,.1]}
   if(p.sectionOnly)root.scenes.push({name:'Gen 1 · rotating assembly',nodes:[]})
   root.scenes[p.sectionOnly?1:0].nodes.push(root.nodes.push(groups[k])-1)
  }
  const name=id+' · '+p.name,primitives=models[p.file].getObjectByName(id).children.map(primitive)
  const mesh=root.meshes.push({name,primitives})-1
  const meta=eu.find(r=>r.ids.includes(id))
  if(p.sectionOnly){
   engineCar=p.vehicle
   sectionNodes.set(id,root.nodes.length)
  }
  groups[k].children.push(root.nodes.push({name,mesh,extras:{id,vehicle:p.vehicle,system:p.system,section:p.section,drawingRows:p.drawingRows,inboardRows:p.inboardRows,lampPlugs:p.lampPlugs,description:p.does,oem:p.oem?.code,drawings:p.esi,bodyshop:meta?.n,thickness:meta?.detail,PCM:p.pins,reference:p.doc||p.manual||p.esi?.[0]?.url}})-1)
 }
 // The cutaway is an alternative to the assembled car. Animate only the
 // moving groups from the same pose function as the site's angle control.
 if(engineCar){
  const count=721,duration=9,frames=Array.from({length:count},(_,i)=>gen1Pose(engineCar,i*Math.PI/180))
  const time=data(Float32Array.from(frames,(_,i)=>duration*i/(count-1)),undefined,'SCALAR',[0],[duration])
  const animation={name:'Gen 1 · 720° · fixed valves and chain',samplers:[],channels:[]}
  for(const [k,[id]] of frames[0].entries()){
   const node=sectionNodes.get(id)
   if(node===undefined)throw Error('Missing section mesh '+id)
   const pos=[],quat=[]
   for(const frame of frames){
    const [,y0,z0,y,z,angle]=frame[k]
    pos.push(0,y-y0*Math.cos(angle)+z0*Math.sin(angle),z-y0*Math.sin(angle)-z0*Math.cos(angle))
    quat.push(Math.sin(angle/2),0,0,Math.cos(angle/2))
   }
   for(const [channel,values,type] of [['translation',pos,'VEC3'],['rotation',quat,'VEC4']]){
    if(channel==='rotation'&&id.includes('_piston'))continue
    const output=data(new Float32Array(values),undefined,type)
    const sampler=animation.samplers.push({input:time,output,interpolation:'LINEAR'})-1
    animation.channels.push({sampler,target:{node,path:channel}})
   }
  }
  root.animations=[animation]
 }
 root.buffers[0].byteLength=n
 let json=Buffer.from(JSON.stringify(root)),jsonLength=align(json.length)
 const all=Buffer.alloc(28+jsonLength+n);all.write('glTF');all.writeUInt32LE(2,4);all.writeUInt32LE(all.length,8)
 all.writeUInt32LE(jsonLength,12);all.write('JSON',16)
 json.copy(all,20);all.fill(32,20+json.length,20+jsonLength);all.writeUInt32LE(n,20+jsonLength);all.write('BIN\0',24+jsonLength)
 let out=28+jsonLength;for(let buf of chunks){buf.copy(all,out);out+=buf.length}
 const result=await validator.validateBytes(all,{uri:filename+'.glb',maxIssues:40,writeTimestamp:false})
 console.log(filename,all.length,root.meshes.length,result.issues.numErrors,'errors',result.issues.numWarnings,'warnings')
 if(result.issues.numErrors||result.issues.numWarnings){console.log(result.issues.messages.slice(0,2));if(result.issues.numErrors>0)throw Error('Validation failed')}
 fs.writeFileSync(path.join(dir,filename+'.glb'),all)
}
;(async()=>{
 await exportModel('Mazda3_MPS_BK',(id,p)=>p.vehicle==='bk')
 await exportModel('Mazda6_MPS_GG',(id,p)=>p.vehicle==='gg')
 const bay=plates.engine.find(page=>page.fig==='8-20')
 const front=bay.ids.filter(id=>!['windshield','dash','wipers'].includes(id))
 await exportModel('Mazda3_MPS_BL_Engine_Bay',id=>front.includes(id))
 await exportModel('Mazda3_BL_5HB_Frame',id=>bareIds.includes(id))
 await exportModel('Mazda3_MPS_2013',(k,p)=>p.file!=='electro'&&!p.spare)
 await exportModel('Mazda3_MPS_Wiring',(k,p)=>p.file==='electro')
 await exportModel('Mazda3_MPS_Factory_Engine',(k,p)=>p.file==='base'&&!p.alternative&&!['filter','downpipe','filler','fuelCouple','refuel','ventFuel','joinFuel','underTie','app','can','brake','clutch','cruise','ignition','tank','cv'].includes(k))
})().catch(e=>{console.error(e);process.exitCode=1})


const data=(file,value)=>{
 fs.mkdirSync('dist/Data',{recursive:true})
 fs.writeFileSync('dist/Data/'+file+'.json',JSON.stringify(value,null,2)+'\n')
}
const {version}=require('./package.json')
const pcmConnectors={
 source:'5866-1A-11H · 0140-7i · printed page 132 · harness side',
 indexing:'Rows and columns start at 1. Model branches include alternatives. Verify equipment before use.',
 positions:Object.entries(pcmFace).map(([pin,[bank,r,c]])=>({
  pin,connector:bank?'0140-701B':'0140-701A',row:r+1,column:c+1,
  drawingColor:mapColor[pin]||null,usedInDrawing:!!mapColor[pin]&&!pcmVariant(pin),
  modelVariant:pcmVariant(pin),branches:Object.keys(circuits).filter(k=>circuits[k].pins?.includes(pin))
 }))
}
data('Connections',{version,description:'Scene units are 100 mm. Routes and seat positions are illustrative.',service:coolingLinks,grounds,strands,circuits,terminals,mapColor,pcmConnectors})
data('Parts',{version,description:'Stock catalog matches require a VIN and market check. 3D placement is approximate.',parts:Object.entries(parts).map(([id,p])=>({
 id,name:p.name,description:p.does,vehicle:p.vehicle,section:p.section,system:p.system,drawingRows:p.drawingRows,inboardRows:p.inboardRows,lampPlugs:p.lampPlugs,connects:p.connects,ends:p.ends,group:p.file,manual:p.doc||p.manual,circuitSource:p.ends&&p.manual?.includes("oem_wiring_system")?p.manual:undefined,drawings:p.esi,sku:p.oem,
 status:p.vehicle?(p.drawingRows?'Grouped drawing reference':p.section==='spec'?'Specification reference':'Workshop section reference'):p.study?'Exterior study':p.oem?'Drawing and US catalog match':p.esi?.some(r=>!r.group)?'Drawing reference':p.esi?'Grouped position':p.groundPoint||p.pins?'Wiring reference':p.doc||p.manual?'Section reference':'Pending review'
}))})
data('Dimensions_BL',plates.body)
data('Body_BL',eu)
data('Underbody_BL',datum)
data('Engine_Bay_8-20',plates.engine.find(page=>page.fig==='8-20').rows)
data('Audit',{version,drawings:checked,referenceNumbers:catalog,scope:'ESI index redraws only selected tables. No VIN fitment or physical routing certification.'})
