// Engine section in 100 mm units. Nominal bore and stroke from the two
// market specifications. The 150.70 mm rod follows the inspection range midpoint.
// Pitch and the drawings' offsets are approximate. This section is displayed instead of the external castings.
import {S,tau,pi,sin,cos,sample,mix,put,T,grid,box,cyl,tor,line,rod,mat,alloy,steel,chrome,black,seal} from '../bl/kit.js'
import {ggValves,ggCamY} from './gg-engine-detail.js'
const journal=.25995
const Y=4.269,Z=.894,X=-.876,pitch=1.019,throwR=.47,rodL=1.507
const pin=i=>X+(i-1.5)*pitch
const oil=mat(0x796447,.76,.314),iron=mat(0x485263,.736,.374),skirt=mat(0xaeb4b9,.72,.29)
const offset=(i,t)=>{
 const a=t+(i===1||i===2?pi:0),d=throwR*sin(a)
 const y=Y+throwR*cos(a),z=Z+d
 return {y,z,piston:y+Math.sqrt(rodL**2-d*d),angle:-Math.asin(d/rodL)}
}
export function gen1Pose(car,t){
 const pose=[['crank',Y,Z,Y,Z,t]]
 for(let i=0;i<4;i++){
  const b=offset(i,0),p=offset(i,t)
  pose.push(['piston'+(i+1),b.piston,Z,p.piston,Z,0],['conrod'+(i+1),b.y,b.z,p.y,p.z,p.angle])
 }
 const camY=car==='gg'?ggCamY:6.949
 for(const s of S)pose.push([s<0?'exCam':'inCam',camY,Z+s*.374,camY,Z+s*.374,t/2])
 return pose.map(([k,...p])=>[car+'_'+k,...p])
}
export function gen1Section({piece,bk}){
 const camY=bk?6.949:ggCamY
 const section=(k,label,ref,rows,note='')=>piece(k,label,'internal',ref,note,{drawingRows:rows,sectionOnly:true})
 section('crank','Crankshaft · 94 mm stroke','mechanism',[3],'Five main journals and four crankpins, Ø51.99 mm. Standard size in Crankshaft Inspection, step 3. Bearing fits are illustrative.')
 for(let i=0;i<=4;i++){
  const x=X+(i-2)*pitch
  cyl(steel,[x,Y,Z],journal,.366,'x',80)
  for(const s of S)cyl(chrome,[x+s*.171,Y,Z],.269,.021,'x',60)
 }
 cyl(steel,[X-2.29,Y,Z],.187,.519,'x',30)
 cyl(iron,[X+2.266,Y,Z],.392,.179,'x',40)
 for(let i=0;i<8;i++)cyl(steel,[X+2.365,Y+.295*cos(i*tau/8),Z+.295*sin(i*tau/8)],.046,.047,'x',6)
 for(let i=0;i<4;i++){
  const x=pin(i),{y,z}=offset(i,0),s=Math.sign(y-Y)
  cyl(chrome,[x,y,z],journal,.451,'x',80)
  for(const k of S){
   const h=x+.279*k
   // Forged webs taper up to the journal and fan out at the counterweight.
   const sh=new T.Shape()
   sh.moveTo(-.223,.477);sh.bezierCurveTo(-.211,.779,.202,.779,.223,.477)
   sh.lineTo(.288,.04);sh.lineTo(.47,-.373);sh.quadraticCurveTo(0,-.81,-.47,-.373);sh.lineTo(-.288,.04);sh.closePath()
   const geo=new T.ExtrudeGeometry(sh,{depth:.128,bevelSegments:2,bevelSize:.024,bevelThickness:.026}).translate(0,0,-.064)
   put(iron,geo,[h,Y,Z],[s<0?pi:0,pi/2,0])
   cyl(steel,[h,Y-.347*s,Z],.117,.182,'x',24)
  }
 }
 for(let i=0;i<4;i++){
  const x=pin(i),{y,z,piston:p}=offset(i,0),n=i+1
  section('piston'+n,'Piston '+n+' · pin, clips and rings','mechanism',[7,8,9,10],'Nominal bore 87.5 mm. The crown and ring profiles are illustrative.')
  // Open bowl, crown lip, two compression rings and a slotted oil ring.
  const profile=[[0,.221],[.18,.216],[.244,.245],[.301,.303],[.41,.303],[.434,.289],[.434,.054],[.43735,.023],[.43735,-.253],[.399,-.28],[.334,-.28],[.324,.134],[0,.139]]
  put(skirt,new T.LatheGeometry(profile.map(a=>new T.Vector2(...a)),52),[x,p,Z])
  for(const dy of [.222,.166,.104,.081])cyl(iron,[x,p+dy,Z],.4375,.019,'y',48)
  cyl(steel,[x,p,Z],.11249,.826,'x',120)
  for(const s of S){
   tor(black,[x+s*.424,p,Z],.098,.011,'x',24)
   cyl(iron,[x+s*.424,p,Z],.069,.004,'x')
  }
  for(let a=0;a<18;a++)cyl(iron,[x+.419*sin(a*tau/18),p+.051,Z+.419*cos(a*tau/18)],.014,.026,[pi/2,a*tau/18,0],8)
  section('conrod'+n,'Connecting rod '+n+' · cap and bearings','mechanism',[6,11,13,14])
  // Open big end with a distinct bearing shell around the crankpin.
  const bore=(d,r,a)=>[x+d,y+r*cos(a*tau),z+r*sin(a*tau)]
  for(const [r,m] of [[journal,oil],[.323,steel]])grid(m,80,1,(u,v)=>bore(.287*(v-.5),r,u))
  for(const k of S)for(const [inR,outR,m] of [[journal,.275,oil],[.275,.323,steel]]){
   grid(m,80,1,(u,v)=>bore(k*.1435,mix(inR,outR,v),u))
  }
  for(const k of S){
   tor(oil,[x+.147*k,y,z],.268,.008,'x',64)
   box(alloy,[x,y+.817,Z+k*.084],[.218,1.068,.046],.016,[k*-.027,0,0])
   box(iron,[x,y-.025,Z+.313*k],[.215,.133,.099],.017)
   cyl(chrome,[x,y-.113,Z+.327*k],.062,.082,'y',6)
  }
  box(steel,[x,y+.803,Z],[.089,1.112,.155],.03)
  for(const r of [.112575,.168])grid(steel,120,1,(u,v)=>[x+(v-.5)*.227,p+r*cos(tau*u),Z+r*sin(tau*u)])
  for(const k of S)grid(oil,120,2,(u,v)=>{
   const r=mix(.112575,.168,v)
   return [x+k*.1135,p+r*cos(tau*u),Z+r*sin(tau*u)]
  })
 }
 for(const s of S){
  const z=Z+s*.374,y=camY
  section(s===1?'inCam':'exCam',s===1?'Intake camshaft and VVT rotor':'Exhaust camshaft and sprocket','valves',[])
  cyl(iron,[X,y,z],.084,4.821,'x',24)
  for(let i=0;i<=4;i++)cyl(chrome,[X+(i-2)*pitch,y,z],.12485,.173,'x')
  for(let i=0;i<4;i++)for(const k of S){
   const phase=([0,3,1,2][i]*pi/2+s*1.13)
   // The base circle and profile are approximate. Peak to heel follows
   // the intake/exhaust lobe height in Camshaft Inspection, step 3.
   const base=.168, lift=(s===1?.4244:.4118)-2*base
   grid(steel,72,2,(u,v)=>{
    const a=u*tau+phase,r=base+lift*Math.max(0,cos(a-phase))**4
    return [pin(i)+k*.198+(v-.5)*.137,y+r*cos(a),z+r*sin(a)]
   })
  }
  const xs=X-2.35
  cyl(iron,[xs,y,z],.316,.122,'x',42)
  cyl(s>0?oil:steel,[xs-.073,y,z],s>0?.274:.21,.104,'x',36)
  cyl(chrome,[xs-.138,y,z],.121,.061,'x',6)
  for(let j=0;j<24;j++){
   const a=tau*j/24
   box(steel,[xs,y+.324*cos(a),z+.324*sin(a)],[.114,.038,.05],.008,[a,0,0])
  }
 }
 if(!bk)ggValves(piece)
 else{
 section('valves','Sixteen valves, springs and retainers','head',[2,3,4,5])
 for(let i=0;i<4;i++)for(const k of S)for(const s of S){
  const x=pin(i)+k*.198
  const v=t=>[x,6.664+t*.593,Z+s*(.19+t*.815)]
  rod(chrome,v(0),v(.221),.023)
  rod(steel,v(-.012),v(.025),.133,24,.067)
  line(iron,sample(54,t=>{const [x,y,z]=v(.054+t*.136);return [x+.079*cos(t*9*pi),y,z+.064*sin(t*9*pi)]}),.014,70)
  rod(alloy,v(.179),v(.208),.091,20)
 }
 }
 section('timing','Timing chain, guides and crank sprocket','timing',[])
 const x=X-2.35
 cyl(iron,[x,Y,Z],.186,.129,'x')
 const points=[]
 for(const s of S){
  const a=s===1?0:-pi/2
  for(let j=0;j<=13;j++){
   const t=a+j*pi/26
   points.push([x,camY+.363*cos(t),Z+s*.374+.363*sin(t)])
  }
 }
 for(let j=0;j<=20;j++){
  const a=(.555+j*.0445)*pi
  points.push([x,Y+.209*cos(a),Z+.209*sin(a)])
 }
 // Equal arc length sampling keeps roller spacing uniform around both wheels.
 const loop=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)),true,'catmullrom',.12)
 for(let i=0;i<92;i++){
  const a=loop.getPointAt(i/92).toArray(),b=loop.getPointAt((i+1)/92).toArray()
  cyl(oil,a,.032,.135,'x',10)
  for(const k of S)rod(steel,[x+k*.046,...a.slice(1)],[x+k*.046,...b.slice(1)],.025,8)
 }
 for(const s of S)rod(iron,[x,4.542,Z+s*.327],[x,camY-.439,Z+s*.75],.041)
}
