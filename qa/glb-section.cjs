// Read the actual published binary data. A valid glTF can still target the wrong
// node, open both engine variants at once or use the wrong crank throw.
'use strict'
const fs=require('node:fs'),assert=require('node:assert/strict')
for(const [code,name] of [['bk','Mazda3_MPS_BK'],['gg','Mazda6_MPS_GG']]){
 const bytes=fs.readFileSync('dist/Models/'+name+'.glb')
 const end=20+bytes.readUInt32LE(12),g=JSON.parse(bytes.toString('utf8',20,end))
 const read=i=>{
  const a=g.accessors[i],v=g.bufferViews[a.bufferView]
  assert.equal(a.componentType,5126)
  return new Float32Array(bytes.buffer,bytes.byteOffset+end+8+(v.byteOffset||0)+(a.byteOffset||0),a.count*({SCALAR:1,VEC3:3,VEC4:4}[a.type]))
 }
 assert.equal(g.scene,0)
 assert.equal(g.scenes.length,2)
 const groups=g.scenes[1].nodes
 assert.equal(groups.length,1)
 const internal=g.nodes[groups[0]]
 assert.equal(internal.name,'internal')
 assert.deepEqual(internal.scale,[.1,.1,.1])
 assert.equal(internal.children.length,13)
 for(const j of g.scenes[0].nodes)assert(!g.nodes[j].children.some(n=>internal.children.includes(n)))
 const anim=g.animations[0],tracks={}
 for(const channel of anim.channels){
  const {node,path}=channel.target,s=anim.samplers[channel.sampler]
  assert(internal.children.includes(node))
  const id=g.nodes[node].extras.id
  assert(id.startsWith(code+'_'))
  const time=read(s.input),values=read(s.output)
  assert(time.length===721&&time[0]===0&&time.at(-1)===9)
  assert(values.length===time.length*(path==='translation'?3:4)&&values.every(Number.isFinite))
  for(let j=1;j<time.length;j++)assert(time[j]>time[j-1])
  ;(tracks[id.slice(3)]??={})[path]=values
 }
 assert.equal(Object.keys(tracks).length,11)
 // 150.70 mm at the centre of the two 150.65–150.75 inspection ranges.
 const rodLength=1.507
 const close=(a,b)=>assert(Math.abs(a-b)<.00001,code+' animation '+a+' vs '+b)
 for(let j=0;j<=720;j++){
  const t=j*Math.PI/180
  for(const [key,rate] of [['crank',1],['inCam',.5],['exCam',.5]]){
   const q=tracks[key].rotation
   close(q[j*4],Math.sin(t*rate/2));close(q[j*4+3],Math.cos(t*rate/2))
  }
  for(let i=1;i<=4;i++){
   const piston=tracks['piston'+i].translation,rod=tracks['conrod'+i]
   const sign=i===1||i===4?1:-1,dy=.47*sign*(Math.cos(t)-1),dz=.47*sign*Math.sin(t)
   close(piston[3*j+1],dy+Math.sqrt(rodLength**2-dz*dz)-rodLength)
   // Transform both ends of each rod through the stored quaternion and translation.
   const q=rod.rotation[4*j],w=rod.rotation[4*j+3],cos=1-2*q*q,sin=2*w*q,y=4.269+sign*.47
   const y1=rod.translation[3*j+1]+y*cos-.894*sin,z1=rod.translation[3*j+2]+y*sin+.894*cos
   close(y1,y+dy);close(z1,.894+dz)
   close(y1+rodLength*cos,y+rodLength+piston[3*j+1]);close(z1+rodLength*sin,.894)
  }
 }
 console.log(name,'· 2 scenes · 11 moving parts · 721 poses checked')
}
