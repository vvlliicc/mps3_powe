// Units = 100 mm. Stock MZR 2.3 DISI examples from Mazda A13 id015000800100.
// Values selected within STD ranges. This is not a measured engine.
import {T,V,S,tau,pi,cos,sin,mix,sample,mat,part,parts,box,rod,cyl,tor,grid,line,alloy,chrome,black,steel,seal} from './kit.js'
import {ringPack,ringSegments} from './bore.js'
import {mazda} from './bodybook.js'
import {spec} from './tasks.js'
const esi=k=>mazda+'esicont/srvc/html/'+k+'.html'
const data='id0150d7800100',ign='id011806800500',cam='id0110d9800700'
const chrome2=mat(0xcdd1d5,.82,.253),ceramic=mat(0xf2f0e7,.014,.265),pale=mat(0xcdd1ce,.56,.326),graphite=mat(0x3e4041,.392,.403),dark=mat(0x21252a,.41,.4),bronze=mat(0xb98d54,.66,.362),blue=mat(0x25498c,.18,.317)
export const crankParts=[],valvetrain=[],sparkParts=[],groups=[]
const r=.47,L=1.507,zc=.83,yc=3.39
export const pose=(i,a)=>{
 const t=a+(i===1||i===2?pi:0),dy=r*cos(t),dz=r*sin(t)
 return {x:-2.54+1.041*i,y:yc+dy,z:zc+dz,py:yc+dy+Math.sqrt(L*L-dz*dz),tilt:Math.asin(-dz/L)}
}
export function stroke(a){
 const out=[['crankshaft',yc,zc,yc,zc,a]]
 for(let i=0;i<4;i++){
  const p=pose(i,0),q=pose(i,a)
  for(const id of groups[i].top)out.push([id,p.py,zc,q.py,zc,0])
  for(const id of groups[i].rod)out.push([id,p.y,p.z,q.y,q.z,q.tilt-p.tilt])
 }
 return out
}
function piece(id,title,info,ls=crankParts,k=data){
 part(id,title,info)
 Object.assign(parts[id],{name:title,does:info,doc:k===data?mazda+'esicont/engine/A13/html/id015000800100.html':esi(k),mechanism:true,manual:k===data?spec:esi(k===ign?'id011806800400':'id0110d9801000'),search:title+' '+info+' '+id})
 ls.push(id)
}
const shape=' Selected stock dimensions from Mazda A13. Other surfaces are approximate.'
// Revolve a radial section about a centre line. Open sectors have two end
// faces, e.g. an installed split compression ring or a connecting rod cap.
const journal=.25995,pinRadius=.11249,skirtRadius=.437325
function revolve(m,center,axis,profile,start=0,arc=tau,n=72){
 const [x,y,z]=center
 const point=(t,r,d)=>axis==='x'?[x+d,y+r*cos(t),z+r*sin(t)]:[x+r*cos(t),y+d,z+r*sin(t)]
 for(let i=0;i<profile.length;i++){
  const [a,d]=profile[i],[b,e]=profile[(i+1)%profile.length]
  grid(m,n,1,(u,v)=>point(start+arc*u,mix(a,b,v),mix(d,e,v)))
 }
 if(arc<tau)for(const t of [start,start+arc])grid(m,1,1,(u,v)=>point(t,mix(profile[0][0],profile[1][0],u),mix(profile[0][1],profile[2][1],v)))
}
const sleeve=(inner,outer,length)=>[[inner,-length/2],[outer,-length/2],[outer,length/2],[inner,length/2]]
piece('crankshaft','Crankshaft · L3','94 mm stroke. Standard-size main and rod journals shown at 51.99 mm. Counterweights are illustrative.')
parts.crankshaft.search+=' crankshaft'
for(let i=0;i<5;i++){
 let x=-2.54+(i-.5)*1.041
 cyl(chrome2,[x,yc,zc],journal,.386,'x',192)
 for(let s of S)tor(steel,[x+s*.146,yc,zc],.2548,.005,'x',72)
 cyl(dark,[x,yc+.25,zc],.026,.013,'y',16)
}
cyl(steel,[-3.558,yc,zc],.193,.654,'x',34)
// Blind pilot-bearing bore. The ESI 07712 depth is axial. Bearing
// diameter, backstop and flange profile are illustrative.
cyl(chrome2,[1.291,yc,zc],.298,.25,'x',36)
revolve(chrome,[0,yc,zc],'x',[[.298,1.416],[.298,1.606],[.156,1.606],[.156,1.416]],0,tau,48)
revolve(steel,[0,yc,zc],'x',[[.295,1.3815],[.494,1.3815],[.494,1.5145],[.295,1.5145]],0,tau,42)
for(let i=0;i<8;i++)cyl(dark,[1.516,yc+.378*cos(i*pi/4),zc+.378*sin(i*pi/4)],.042,.015,'x',16)
for(let i=0;i<4;i++){
 let {x,y,z,py,tilt}=pose(i,0),sg=i===0||i===3?1:-1
 part('crankshaft')
 cyl(chrome2,[x,y,z],journal,.4,'x',192)
 for(const s of S){
  const u=x+s*.268
  cyl(steel,[u,y,zc],.308,.192,'x',36)
  box(steel,[u,yc+.218*sg,zc],[.177,.61,.586],.081)
  // Forged counterweight with a machined arcuate rim.
  const face=(v,w,d)=>[u+.089*d,yc-sg*(.16+.585*w)*cos(v*1.65-.825),zc+(.16+.585*w)*sin(v*1.65-.825)]
  for(const k of S){grid(steel,24,2,(v,w)=>face(v,w,k));grid(steel,2,4,(v,w)=>face((k+1)/2,w,2*v-1))}
  grid(alloy,24,2,(v,w)=>face(v,1,2*w-1));grid(steel,16,2,(v,w)=>face(v,0,2*w-1))
  cyl(steel,[u,yc,zc],.341,.192,'x',32)
  for(let d of S)cyl(graphite,[u+s*.091,yc-.55*sg,zc+.185*d],.047,.014,'x',14)
 }
 const num=i+1,group={top:[],rod:[]};groups.push(group)
 const member=(type,id,name,info)=>{const k=id+num;group[type].push(k);piece(k,name+' No. '+num,info+shape)}
 member('rod','rod','Connecting rod','150.70 mm between centres. Example standard-size bearing and wrist-pin fit.')
 // Diametral oil clearance 0.039 mm, bearing wall 1.507 mm.
 const R=journal+.000195
 const bearing=side=>{
  revolve(chrome2,[x,y,z],'x',sleeve(R,R+.01507,.336),side,pi,96)
  revolve(alloy,[x,y,z],'x',sleeve(R+.01507,.339,.3415),side,pi,96)
 }
 bearing(-pi/2)
 for(const s of S){
  box(alloy,[x,y+.842,z+.079*s],[.165,1.083,.064],.024)
  box(steel,[x,y+.073,z+.337*s],[.242,.146,.105],.023)
 }
 box(steel,[x,y+.838,z],[.087,1.055,.165],.029)
 revolve(pale,[x,py,zc],'x',sleeve(.112575,.176,.207),0,tau,192)
 member('rod','bigEnd','Rod cap and bolts','Lower half of the connecting rod and bearing.')
 bearing(pi/2)
 for(const s of S){
  box(alloy,[x,y-.079,z+.337*s],[.245,.158,.111],.022)
  cyl(chrome2,[x,y-.19,z+.337*s],.055,.071,'y',6)
  cyl(steel,[x,y-.162,z+.337*s],.067,.025,'y',24)
 }
 member('top','piston','Piston','Example stock skirt 87.465 mm in an 87.500 mm reference bore. The crown and pin height are estimates.')
 // Groove width minus ring width is the axial clearance. Split angles give
 // chord gaps at the nominal bore. Ring clocking is for display only.
 const pack=ringPack
 const section=[[.223,.119],[.212,.146],[.186,.2],[.16,.246],[0,.246],[0,.298],[.221,.298],[.309,.317],[.431,.317],[.434,.305]]
 for(const [h,w,d] of pack){
  const u=h+(w+d)/2,b=h-(w+d)/2
  section.push([.434,u],[.397,u],[.397,b],[.434,b])
 }
 section.push([.434,.114],[.389,.114],[.383,.118])
 revolve(pale,[x,py,zc],'y',section,0,tau,96)
 for(const s of S){
  const skirt=(u,v,rad)=>{let t=(u-.5)*(1.68-v*.32);return [x+rad*sin(t),py+.113-v*.36+.074*v*t*t,zc+s*rad*cos(t)]}
  grid(graphite,36,9,(u,v)=>skirt(u,v,skirtRadius))
  grid(pale,36,3,(u,v)=>skirt(u,1,skirtRadius-v*.054))
  grid(pale,36,8,(u,v)=>skirt(u,v,skirtRadius-.054))
  for(const t of [0,1])grid(alloy,2,6,(u,v)=>skirt(t,v,skirtRadius-u*.054))
  revolve(alloy,[x+s*.235,py,zc],'x',sleeve(.11253,.165,.224),0,tau,192)
 }
 member('top','pin','Wrist pin','22.498 mm outside diameter. The inner profile is illustrative.')
 revolve(chrome2,[x,py,zc],'x',sleeve(.073,pinRadius,.718),0,tau,192)
 member('top','rings','Piston rings','Split top and second compression rings with two oil rails and an expander.')
 for(const [h,w,,gap,phase] of pack){
  const a=Math.asin(gap/.875)
  for(const [d,t] of h<.2?[[-.0155,.006],[.0155,.006]]:[[0,w]]){
   revolve(chrome2,[x,py+h+d,zc],'y',sleeve(.405,.4375,t),phase+a,tau-2*a,ringSegments)
   revolve(dark,[x,py+h+d,zc],'y',sleeve(.43749,.4375,t*.42),phase+a,tau-2*a,ringSegments)
  }
 }
 for(let k=0;k<64;k++){
  const a=tau*k/64
  box(bronze,[x+.421*sin(a),py+.153,zc+.421*cos(a)],[.026,.024,.011],0,[0,a,0])
 }
 // Plugs with actual 14 mm major diameter, 25 mm reach, 16 mm across flats.
 const id='plug'+num
 piece(id,'Spark plug No. '+num+' · NGK SILTR6A7G','Mazda 01-18. New plug reference gap 0.60–0.70 mm. Modeled gap 0.65 mm. Thread, tapered seat, insulator and electrodes have separate surfaces.',sparkParts,ign)
 parts[id].search+=' spark plug spark plug'
 const Y=5.766,at=h=>[x,Y+h,zc]
 cyl(steel,at(.125),.063,.25,'y',40)
 line(chrome2,sample(500,u=>[x+.065*cos(tau*20*u),Y+.005+.24*u,zc+.065*sin(tau*20*u)]),.005,500,false,6)
 cyl(chrome2,at(.259),.078,.018,'y',36,.067)
 cyl(alloy,at(.311),.16/Math.sqrt(3),.086,'y',6)
 for(let t of [.269,.35,.366,.377])cyl(chrome2,at(t),.078,.012,'y',36)
 cyl(ceramic,at(.529),.054,.309,'y',36)
 for(let k=0;k<5;k++)tor(ceramic,at(.529+k*.031),.052,.01,'y',38)
 for(let t of [.415,.478])tor(blue,at(t),.053,.002,'y',36)
 cyl(chrome2,at(.721),.033,.087,'y',32)
 for(let t of [.682,.752])cyl(chrome,at(t),.039,.021,'y',30)
 tor(alloy,at(.002),.053,.01,'y',44);cyl(dark,at(-.002),.044,.005,'y',36)
 cyl(ceramic,at(-.012),.03,.026,'y',28,.013)
 cyl(chrome,at(-.03),.004,.01,'y',20)
 line(alloy,[[x-.056,Y+.003,zc],[x-.055,Y-.033,zc],[x-.046,Y-.046,zc],[x-.023,Y-.0472,zc],[x+.005,Y-.0472,zc]],.006,22,false,10)
 // Physical boot continues into the well to the positive terminal.
 part('coil'+num);cyl(seal,[x,6.454,zc],.104,.184,'y',26);tor(black,[x,6.374,zc],.106,.013,'y')
 parts['coil'+num].doc=esi('id011806800200')
}
for(let i=0;i<5;i++){
 const id='mainBearing'+(i+1)
 piece(id,'Main bearing No. '+(i+1),'Stationary split shells. Example diametral oil clearance 0.028 mm. Axial length is illustrative.')
 const center=[-2.54+(i-.5)*1.041,yc,zc]
 for(const a of [-pi/2,pi/2])revolve(a<0?bronze:alloy,center,'x',sleeve(journal+.00014,journal+.02524,.251),a,pi,96)
}
for(let s of S){
 const side=s>0?'in':'ex',val=s>0?'intake':'exhaust',z=zc+s*.813
 piece('cam'+side,'Camshaft · '+val,'One of two camshafts DOHC. Timing and lobe shapes are illustrative.',valvetrain,cam)
 cyl(steel,[-.97,6.744,z],.113,4.733,'x',40)
 for(let i=0;i<=4;i++)cyl(chrome2,[-3.06+i*1.041,6.744,z],.12485,.197,'x',64)
 cyl(steel,[-3.351,6.744,z],.543,.181,'x',48)
 tor(chrome2,[-3.45,6.744,z],.505,.027,'x',48)
 cyl(alloy,[-3.452,6.744,z],.223,.092,'x',32)
 for(let j=0;j<34;j++){let a=tau*j/34;box(steel,[-3.351,6.744+.55*cos(a),z+.55*sin(a)],[.152,.063,.059],.01,[a,0,0])}
 for(let i=0;i<4;i++)for(let j of S){
  const x=pose(i,0).x+.178*j,u=(i*1.6+s*1.046)
  part('cam'+side)
  cyl(alloy,[x,6.744+.05*cos(u),z+.05*sin(u)],.167,.115,'x',34)
  piece('valve'+side+(i*2+(j+3)/2),'Valve · '+val+' No. '+(i*2+(j+3)/2),'Valve head, stem and spring. Stock length from A13. The installed angle and valve timing are estimates.',valvetrain,cam)
  // Length includes the valve head. Keep the same lateral offset to
  // the cam centre while setting the inlet and exhaust stems separately.
  const length=s>0?1.0339:1.0465,dz=.719,dy=Math.sqrt((length/1.03)**2-dz**2)
  const pos=t=>[x,5.842+dy*t,zc+s*(.187+dz*t)]
  rod(chrome2,pos(0),pos(1),s>0?.02989:.02986,36);rod(alloy,pos(-.03),pos(.024),s>0?.164:.137,28)
  piece('tappet'+side+(i*2+(j+3)/2),'Tappet · '+val+' No. '+(i*2+(j+3)/2),'Under a cam lobe. Dimensions are approximate.',valvetrain,'id0110d9800100')
  rod(steel,pos(.839),pos(.991),.154875,48)
  part('valve'+side+(i*2+(j+3)/2))
  line(steel,sample(76,t=>{let p=pos(.455+t*.345465*1.03/length);return [x+.096*cos(12*pi*t),p[1]+.068*sin(12*pi*t),p[2]-s*.068*sin(12*pi*t)]}),.018,76,false,6)
 }
}
for(let key of ['cover','head','block','sump','belt','clutchDisc'])parts[key].doc??=esi(key==='head'?cam:'id0110d9800500')
export const timing=[]


// Mazda ESI 01-10, am3zzw00021083. Chains are represented at rest.
const mech=(id,name)=>piece(id,name,'Drive layout. Geometry and timing are illustrative.',timing,'id0110d9801000')
function sprocket(id,name,x,y,z,rad,n){
 mech(id,name)
 cyl(steel,[x,y,z],rad,.131,'x',44);tor(chrome2,[x-.066,y,z],rad*.76,.016,'x')
 for(let i=0;i<n;i++){let a=tau*i/n;box(alloy,[x,y+rad*cos(a),z+rad*sin(a)],[.109,.066,.054],.008,[a,0,0])}
}
sprocket('crankGear','Crankshaft sprocket',-3.353,yc,zc,.272,17)
sprocket('oilDrive','Oil pump drive sprocket',-3.528,yc,zc,.187,15)
sprocket('oilDriven','Oil pump driven sprocket',-3.528,2.626,.261,.214,16)
rod(alloy,[-3.221,2.94,.51],[-3.617,2.626,.261],.111,22)
function links(id,name,ps,x,count){
 mech(id,name)
 const c=new T.CatmullRomCurve3(ps.map(([y,z])=>V([x,y+(id==='timingChain'?.212*Math.min(1,Math.max(0,(y-3.4)/2.94)):0),z])),true,'centripetal')
 for(let i=0;i<count;i++){
  let a=c.getPointAt(i/count),b=c.getPointAt((i+1)/count)
  cyl(steel,a.toArray(),.039,.145,'x',10)
  for(const s of S){
   let dx=s*(.073+.014*(i%2))
   rod(i%2?chrome2:alloy,[x+dx,a.y,a.z],[x+dx,b.y,b.z],.029,8)
   cyl(dark,[x+dx*1.15,a.y,a.z],.017,.055,'x',9)
  }
 }
}
links('timingChain','Timing chain',[[3.1,.83],[3.18,1.037],[3.343,1.127],[4.959,1.686],[6.43,2.216],[6.779,2.177],[7.06,1.883],[7.114,1.606],[7.114,.019],[7.064,-.21],[6.836,-.482],[6.448,-.557],[4.946,-.019],[3.357,.526],[3.167,.63]],-3.351,108)
links('oilChain','Oil pump chain',[[3.591,.875],[3.391,1.041],[3.229,.976],[2.482,.437],[2.391,.265],[2.451,.095],[2.652,.036],[2.821,.126],[3.481,.639]],-3.528,34)
for(let s of S){
 mech(s===1?'guide':'tensionArm',s===1?'Chain guide':'Tensioner arm')
 line(dark,[[-3.346,3.68,.83+s*.554],[-3.346,5.028,.83+s*1.016],[-3.346,6.362,.83+s*1.449]],.082,25,false,10)
 for(const y of [3.756,6.024])cyl(chrome2,[-3.384,y,.83+s*(.595+.358*(y-3.756))],.081,.203,'x',6)
}
mech('tensioner','Timing chain tensioner')
box(alloy,[-3.346,4.129,-.264],[.243,.417,.405],.051);cyl(chrome2,[-3.346,4.129,-.018],.089,.262,'z')
mech('oilGuide','Oil pump chain guide')
rod(dark,[-3.527,2.657,.661],[-3.527,3.063,.982],.05,12)
mech('oilTension','Oil pump chain tensioner')
rod(dark,[-3.527,2.901,.077],[-3.527,3.377,.439],.06,12)
cyl(steel,[-3.572,3.197,.241],.113,.217,'x',24)
mech('vvt','Variable valve timing actuator')
cyl(steel,[-3.489,6.744,1.643],.395,.138,'x',40)
for(let i=0;i<5;i++)cyl(chrome2,[-3.574,6.744+.318*cos(i*tau/5),1.643+.318*sin(i*tau/5)],.045,.051,'x',6)
mech('frontSeal','Front crankshaft seal');tor(seal,[-3.682,yc,zc],.219,.049,'x')
mech('rearSeal','Rear crankshaft seal');tor(seal,[1.251,yc,zc],.341,.054,'x')
mech('headGasket','Head gasket')
for(let i=0;i<4;i++){
 const x=pose(i,0).x
 tor(steel,[x,5.68,zc],.451,.012,'y',48)
 grid(graphite,66,3,(u,v)=>{const a=tau*u,r=mix(.461,Math.min(.519/Math.abs(cos(a)),.812/Math.abs(sin(a))),v);return [x+r*cos(a),5.683,zc+r*sin(a)]})
}
export const internals=[...crankParts,...valvetrain,...sparkParts]
export const timingView=[...timing.filter(i=>i!=='headGasket'&&i!=='rearSeal'),'camin','camex','crankshaft','oilPump']
