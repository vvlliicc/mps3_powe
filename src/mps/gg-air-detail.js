// US 2006 Mazdaspeed6, L3 with TC, looking aft from the grille.
// Mazda press photograph https://news.mazdausa.com/download/2006_MAZDASPEED6-1.jpg
// Workshop drawing numbers identify layout and parts. Surface contours,
// material shades, openings, elbow radii and clamp positions are estimates.
import {T,S,pi,tau,cos,sin,mix,sample,put,grid,line,box,cyl,tor,rod,mat,alloy,steel,plastic,black,seal,ivory,red,blue} from '../bl/kit.js'
const nylon=mat(0x36393f,.06,.56),shroud=mat(0x16181a,.04,.72)
const clip=mat(0xb1aca2,.66,.34),stamping=mat(0x242429,.46,.38)
const cap=mat(0xb42125,.08,.46),decal=mat(0xeac437,.02,.64)
const polygon=points=>new T.Shape(points.map(p=>new T.Vector2(...p)))

// A moulding with a flat seating face and a bevelled, sloping crown.
// Extrusion is local +Z. Map onto the XZ footprint before varying depth.
function mould(m,outline,base,height,r){
 const geometry=new T.ExtrudeGeometry(polygon(outline.map(([x,z])=>[x,-z])),{
  depth:1,bevelSegments:4,bevelSize:r,bevelThickness:r
 })
 const p=geometry.attributes.position
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),z=-p.getY(i)
  p.setXYZ(i,x,mix(base,height(x,z),(p.getZ(i)+r)/(1+2*r)),z)
 }
 geometry.computeVertexNormals()
 put(m,geometry)
}

// Intake removal 334911165 and location index 452131340, item 1. The curved inlet
// faces up under the scoop. The *other* port, underneath the element,
// still feeds the separate resonance chamber. Keep the two bores distinct.
const X=4.782,Y=5.339,bore=.312,outer=.367
export function ggAirPort(x,y,z){
 const wall=polygon([[-1.231,-.895],[1.231,-.895],[1.231,.895],[-1.231,.895]])
 const hole=new T.Path()
 hole.absarc(X-x,Y-y,bore,0,tau,true)
 wall.holes.push(hole)
 put(plastic,new T.ExtrudeGeometry(wall,{depth:.106,bevelEnabled:false,curveSegments:20}),[x,y,z-.053])
 const bend=(t,r,v)=>{
  const a=t*pi/2
  const R=.541+r*sin(v*tau)
  return [X+r*cos(v*tau),Y+.541-R*cos(a),5.227+R*sin(a)]
 }
 const skirt=(v,r,h)=>[X+r*cos(v*tau),h,5.768+r*sin(v*tau)]
 for(const r of [bore,outer]){
  grid(plastic,40,1,(v,t)=>{
   const [x,y]=bend(0,r,v)
   return [x,y,mix(r===bore?z+.053:z+.038,5.227,t)]
  },r===bore)
  grid(plastic,40,18,(v,t)=>bend(t,r,v),r===bore)
  grid(plastic,40,1,(v,t)=>skirt(v,r,mix(5.88,6.258,t)),r===bore)
 }
 grid(plastic,40,1,(v,t)=>skirt(v,mix(bore,outer,t),6.258))
 tor(nylon,[X,6.252,5.768],.349,.03,'y',40)
 tor(seal,[X,6.153,5.768],.365,.019,'y',40)
 tor(nylon,[X,Y,5.075],.365,.031,'z',40)
}

// The lip, two returns and roof of the scoop form a hollow channel. The
// lower opening sits directly over the turned-up inlet on the lower case.
function scoop(){
 const top=(x,z)=>6.955-.193*(z-5.032)-.055*(x-X)
 const outline=[[4.19,5.032],[5.53,5.032],[5.164,6.232],[4.262,6.232]]
 const face=(i,t,d)=>{
  const a=outline[i],b=outline[(i+1)%4]
  const x=mix(a[0],b[0],t),z=mix(a[1],b[1],t)
  return [x,top(x,z)-d,z]
 }
 for(const d of [0,.057])grid(nylon,1,1,(v,t)=>face(0,v,d).map((a,i)=>mix(a,face(2,1-v,d)[i],t)),d===0)
 for(let i=0;i<4;i++){
  grid(nylon,1,1,(u,v)=>face(i,u,v*.057))
  line(nylon,sample(2,u=>face(i,u,.03)),.032,4)
 }
 for(const i of [1,3]){
  const wall=(u,v)=>{
   const [x,y,z]=face(i,u,.026)
   return [x,mix(y,6.322+.041*(z-5.032),v),z]
  }
  grid(plastic,4,1,wall)
  line(nylon,sample(4,t=>wall(t,1)),.025,6)
  const edge=i===1?1:0
  rod(nylon,wall(edge,0),wall(edge,1),.025,10)
 }
}

export function ggAirLid(u,w){
 // The low shelf below the MAF closes the unused corner of the rectangular
 // filter seal. Keep the sensor forward of the relay cover and off the lid.
 box(plastic,[u,6.259,w],[2.465,.079,2.21],.035)
 const top=(x,z)=>7.079+.275*(5.076-z)/2.195+.087*(u-x)
 mould(nylon,[[5.015,2.939],[6.01,2.939],[6.01,5.022],[3.705,5.022],
  [3.705,4.398],[4.664,4.354],[4.768,4.282]],6.268,top,.055)
 // Injection mark visible in the Mazda photograph.
 const p=[5.419,top(5.419,3.623),3.623]
 cyl(plastic,p,.029,.014,'y',16)
 tor(nylon,p,.03,.009,'y',16,6)
 scoop()
 for(let i=0;i<7;i++){
  const z=3.194+i*.234
  const tri=polygon([[6.043,6.267],[6.145,6.267],[6.043,top(6.06,z)-.131]])
  put(plastic,new T.ExtrudeGeometry(tri,{depth:.032,bevelEnabled:false}),[0,0,z-.016])
  box(seal,[6.091,5.731,z],[.119,.903,.06],.016)
 }
 for(const a of [3.937,5.795]){
  // Rolled metal spring catch on the lower pivot. A split plastic
  // saddle on the lid receives the catch below its turned end.
  for(const s of S)box(plastic,[a+s*.073,6.401,5.106],[.042,.32,.12],.017)
  cyl(steel,[a,6.17,5.13],.043,.255,'x')
  const strip=[[6.174,5.141],[6.192,5.203],[6.249,5.218],[6.372,5.163],[6.453,5.131],[6.472,5.158],[6.472,5.197]]
  grid(clip,1,strip.length-1,(t,k)=>{
   const [y,z]=strip[Math.round(k*(strip.length-1))]
   return [a+.098*(t-.5),y,z]
  })
  for(const s of S)line(clip,strip.map(([y,z])=>[a+s*.05,y,z]),.009,24)
  cyl(clip,[a,6.472,5.197],.015,.107,'x',12)
  cyl(clip,[a,6.174,5.141],.048,.113,'x',16)
 }
}

// 560084857 / 560091148, parts 1–6. The battery box is open at the top.
// The six plugs and two yellow warning panels follow the US press car.
// The tiny warning marks indicate layout only, without invented part IDs.
function batteryMarkings(x,y,z){
 for(const s of S){
  const a=x+.337,b=z+s*.625
  box(decal,[a,y+.006,b],[.37,.016,.752],.007)
  for(let i=0;i<2;i++){
   const px=a+(s>0?.054:0)+(s>0?.105:.151)*(i-.5)
   for(let j=0;j<15;j++){
    const w=(s>0?.09:.136)*[1,.74,.98,.85,.67][(i+2*j)%5]
    box(black,[px,y+.015,b+.329-j*.047],[w,.004,j%7?.011:.019])
   }
  }
  if(s<0)continue
  box(ivory,[a-.132,y+.015,b],[.096,.008,.726],.003)
  for(let i=0;i<6;i++){
   const px=a-.132,pz=b+.286-.114*i
   if(i%3===0){
    cyl(black,[px,y+.021,pz],.048,.006,'y',3)
    cyl(decal,[px,y+.024,pz],.036,.005,'y',3)
   }else if(i%3===1){
    tor(red,[px,y+.021,pz],.034,.007,'y',12,5)
    box(red,[px,y+.023,pz],[.069,.006,.01],0,[0,.77,0])
   }else{
    cyl(blue,[px,y+.02,pz],.039,.006,'y',14)
    box(ivory,[px,y+.024,pz],[.048,.005,.014])
   }
  }
 }
 // Recycling mark between the strap and the positive boot.
 for(let i=0;i<3;i++){
  const p=(a,b)=>{
   const t=i*tau/3+.2
   return [x-.432+a*cos(t)-b*sin(t),y+.005,z+.443+a*sin(t)+b*cos(t)]
  }
  line(ivory,[[.045,.076],[.096,.076],[.127,.027],[.089,-.039]].map(q=>p(...q)),.01,10)
  line(ivory,[[.080,-.007],[.088,-.048],[.127,-.028]].map(q=>p(...q)),.01,6)
 }
}
export function ggBatteryDetail(x,y,z){
 // Thin wrap with clipped corners and a folded front edge. Drop the rim
 // where the starter branch exits the boot. The left edge clears the clutch feed.
 const outline=[[-.664,-1.111],[-.599,-1.165],[.593,-1.165],[.666,-1.107],
  [.666,-1.055,-.073],[.666,-.872,-.073],[.666,-.817],
  [.666,1.083],[.592,1.179],[.493,1.185],[.428,1.185,-.102],[.177,1.185,-.102],
  [.095,1.185],[-.139,1.185],[-.217,1.185,-.064],[-.47,1.185,-.064],
  [-.553,1.185],[-.664,1.079],[-.664,-1.111]]
 const rim=outline.map(([a,b,h=.053])=>[x+a,y+h,z+b])
 for(let i=1;i<rim.length;i++){
  const a=rim[i-1],b=rim[i]
  grid(shroud,1,1,(v,t)=>[mix(a[0],b[0],v),mix(mix(a[1],b[1],v),5.86,t),mix(a[2],b[2],v)])
  rod(shroud,a,b,i===2?.005:.012,8)
 }
 for(let i=0;i<19;i++)rod(shroud,[x-.55,6.022+.08*i,z+1.184],[x+.565,6.022+.08*i,z+1.184],.007,6)
 box(black,[x,y-.095,z],[1.333,.19,2.31],.055)
 for(const side of S){
  for(let i=0;i<3;i++){
   const px=x-.058,pz=z+(side>0?.212+.218*i:-.272-.321*i)
   cyl(plastic,[px,y+.009,pz],.1,.027)
   tor(seal,[px,y+.017,pz],.092,.008,'y',20,5)
   for(const angle of [0,pi/2])
    box(black,[px,y+.022,pz],[.137,.006,.021],0,[0,.31*side+i*.3+angle,0])
  }
 }
 batteryMarkings(x,y,z)
 // Front positive terminal. Retain the starter boot and the lateral
 // supply socket as distinct seats, with a flared skirt and ribbed tab.
 const a=x-.422,b=z+.862
 box(cap,[a,y+.154,b],[.446,.243,.381],.074)
 box(cap,[x-.165,y+.12,b],[.222,.139,.207],.046)
 box(cap,[a,y+.089,b],[.459,.052,.392],.024)
 for(let i=0;i<3;i++)box(cap,[a+.095+.03*i,y+.275,b],[.015,.018,.251],.007)
 for(const d of [[.123,.009,.025],[.025,.009,.123]])box(cap,[a-.041,y+.278,b],d)
 // Rear negative terminal and exposed clamp, with its crimp and collar.
 const nx=x-.437,nz=z-.867
 cyl(steel,[nx,y+.057,nz],.14,.103)
 cyl(alloy,[nx,y+.1,nz],.088,.198)
 tor(clip,[nx,y+.134,nz],.119,.036,'y')
 box(clip,[x-.3,y+.105,nz],[.137,.076,.127],.023)
 cyl(steel,[x-.29,y+.144,nz],.076,.033)
 cyl(clip,[x-.29,y+.169,nz],.056,.064,'y',6)
 rod(clip,[x-.351,y+.124,nz-.018],[x-.214,y+.154,nz-.029],.072,16)
}

export function ggClamp(z){
 // Raised edges pressed into the strap, a wider pad at each fixing,
 // and a turned lower end on the vertical tie rod.
 const stations=[[3.034,7.62,.123],[3.425,7.625,.121],[3.595,7.668,.092],
  [3.775,7.668,.093],[3.95,7.625,.128],[4.903,7.625,.126],
  [5.117,7.606,.125],[5.211,7.546,.115],[5.384,7.19,.103],
  [5.478,7.058,.109],[5.548,7.015,.111],[5.626,7.038,.111],[5.818,7.121,.117]]
 const profile=[[-1,.043],[-.87,.044],[-.77,.012],[-.63,0],[.63,0],[.77,.012],[.87,.044],[1,.043],
  [1,.008],[.91,.007],[.78,-.022],[.62,-.035],[-.62,-.035],[-.78,-.022],[-.91,.007],[-1,.008],[-1,.043]]
 grid(stamping,stations.length-1,profile.length-1,(u,v)=>{
  const [x,y,w]=stations[Math.round(u*(stations.length-1))]
  const [a,b]=profile[Math.round(v*(profile.length-1))]
  return [x,y+b,z+a*w]
 })
 for(const s of S)line(stamping,stations.map(([x,y,w])=>[x,y+.039,z+s*w*.96]),.012,80)
 cyl(stamping,[3.067,7.62,z],.131,.062,'y',24)
 // Seat the outer eye on the sloping inner wing, inboard of the raised
 // flange. The stud alone enters the panel, leaving the hex head exposed.
 const seat=(m,r,d,height,n=24)=>{
  const normal=new T.Vector3(-.45,1,-.09).normalize()
  const point=h=>new T.Vector3(5.818,7.121,z).addScaledVector(normal,h).toArray()
  rod(m,point(height-d/2),point(height+d/2),r,n)
 }
 seat(stamping,.131,.072,.004)
 seat(steel,.041,.14,-.028)
 seat(clip,.103,.024,.049)
 seat(steel,.071,.067,.092,6)
 line(steel,[[3.06,5.94,z],[3.06,5.825,z],[3.114,5.79,z],[3.151,5.831,z]],.033,20,false,10)
 cyl(steel,[3.067,7.746,z],.033,.18)
 for(let i=0;i<5;i++)tor(clip,[3.067,7.77+.014*i,z],.032,.005,'y',12,5)
}

// The US photo shows a sloping top with a lowered outboard step.
// All visible joins and catches stay on the removable lid.
export function ggFuseCover(){
 const top=(x,z)=>7.565-.072*(x-5.425)-.025*(z-2.07)
 mould(nylon,[[4.803,1.482],[5.923,1.496],[6.001,2.651],[4.945,2.664],[4.813,2.515]],7.402,top,.047)
 for(const x of [5.123,6.032]){
  for(const s of S)box(seal,[x+s*.06,7.398,2.715],[.024,.219,.052],.011)
  box(plastic,[x,7.282,2.749],[.148,.061,.041],.012)
 }
}

// A continuous corrugated boot around the battery supply, beginning at
// the red terminal sleeve. Its pitch is a photo estimate, not a wiring spec.
export function ggPositiveSleeve(curve,r){
 const start=.054,stop=.885
 const folds=Math.round((stop-start)*curve.getLength()/.039)
 const steps=folds*4
 const frames=curve.computeFrenetFrames(steps+1,false)
 // Sample the local tangent on the same subarc as the sleeve.
 const rings=sample(steps,t=>{
  const u=mix(start,stop,t),p=curve.getPointAt(u),d=curve.getTangentAt(u)
  const n=frames.normals[Math.round(u*(steps+1))].clone().projectOnPlane(d).normalize()
  const b=new T.Vector3().crossVectors(d,n)
  const radius=r*((t===0||t===1) ? .951 : 1.096-.096*cos(tau*folds*t))
  return k=>p.clone().addScaledVector(n,radius*cos(k*tau)).addScaledVector(b,radius*sin(k*tau)).toArray()
 })
 grid(plastic,16,steps,(u,v)=>rings[Math.round(steps*v)](u))
}
