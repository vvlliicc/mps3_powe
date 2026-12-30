import {S,V,parts,pi,tau,sin,cos,mix,sample,grid,box,ball,cyl,tor,line,rod,mat,alloy,steel,chrome,black,plastic,seal,ivory,yellow} from '../bl/kit.js'
import {ggInduction,ggTrim,ggMount} from './gg-bay.js'
import {gen1Bay} from './gen1-bay.js'
import {ggDrive} from './gg-drive.js'
import {firstHead,chargeCooler,recirculation} from './gen1.js'
import {gen1Section} from './gen1-section.js'
import {ggBlock,ggHead,ggPump,ggSwirl,ggAirbox,ggResonator,ggInsulator} from './gg-engine-detail.js'

// The L3 turbo installation is transverse in both cars. These are estimated
// centre lines between component ports, not shop dimensions or hose lengths.
const cast=mat(0x83817e,.48,.518),tube=mat(0x907d69,.662,.457),hot=mat(0x644b3c,.574,.527),galv=mat(0x858991,.699,.371)
const soot=mat(0x040506,.012,.952)
function stud(p,a='y',r=.069){
 cyl(steel,p,r*1.295,.057,a)
 cyl(chrome,p,r,.104,a,6)
}
// Revolve a radial section around the transverse shaft. Adjacent points
// describe the inner wall, lip or rolled edge. No end cap spans the bore.
function inletRing(material,profile){
 for(let i=1;i<profile.length;i++){
  const [x,r]=profile[i-1],[x1,r1]=profile[i]
  grid(material,56,1,(u,v)=>{
   const a=tau*u,d=mix(r,r1,v)
   return [mix(x,x1,v),5.052+d*cos(a),-1.623+d*sin(a)]
  })
 }
}
const impeller=mat(0xb2bbc4,.69,.305),scrollWall=mat(0x37393e,.48,.57)
function compressorMouth(){
 // K0422-881/-882 component catalogue, wheel 202-05-0007. The six
 // splitters and six full blades share a contoured backplate. Blade
 // sweep, housing dimensions and lip treatment are display geometry.
 const centre=x=>[x,5.052,-1.623]
 inletRing(cast,[[.434,.416],[.516,.418],[.552,.389],[.687,.365],[.711,.377],[.739,.377],[.745,.363],[.808,.363],[.82,.38],[.841,.38],[.856,.358]])
 inletRing(alloy,[[.856,.358],[.862,.347],[.862,.302],[.854,.291],[.789,.273]])
 inletRing(scrollWall,[[.789,.273],[.682,.238],[.63,.234],[.555,.254],[.493,.305],[.478,.334]])
 tor(steel,centre(.752),.363,.007,'x',56)
 tor(alloy,centre(.524),.404,.013,'x',56)
 cyl(scrollWall,centre(.49),.342,.021,'x',56)
 cyl(steel,centre(.503),.282,.014,'x',56)
 grid(impeller,48,12,(u,v)=>{
  const d=.061+.138*(1-v)**3
  return [.506+.166*v,5.052+d*cos(tau*u),-1.623+d*sin(tau*u)]
 })
 for(let i=0;i<12;i++){
  const split=i%2===1
  const blade=(u,v,bias)=>{
   const t=u*(split?.68:1),x=.509+.154*t
   const root=.061+.135*(1-t)**3,tip=.225+.055*(1-t)**2.3
   const d=mix(root-.003,tip,v)
   const a=i*tau/12+.64*t-.48*v*(1-.62*t)+bias/d
   return [x,5.052+d*cos(a),-1.623+d*sin(a)]
  }
  for(const side of S)grid(impeller,12,6,(u,v)=>blade(u,v,.004*side),side<0)
  grid(alloy,12,1,(u,v)=>blade(u,1,(v-.5)*.008))
  grid(alloy,6,1,(u,v)=>blade(1,u,(v-.5)*.008))
 }
 cyl(steel,centre(.675),.067,.022,'x',30)
 cyl(chrome,centre(.706),.054,.049,'x',6)
 cyl(steel,centre(.735),.029,.016,'x',24)
 // Ribs die into the casting before the rubber sleeve starts.
 for(let i=0;i<6;i++){
  const a=i*tau/6+.25
  rod(cast,[.52,5.052+.401*cos(a),-1.623+.401*sin(a)],
   [.684,5.052+.36*cos(a),-1.623+.36*sin(a)],.017,9,.008)
 }
}
function band(a,b,r){
 rod(alloy,a,b,r+.023,22)
 // Project the screw seat onto the band. A global height offset
 // puts it inside the nearly vertical compressor discharge hose.
 const axis=V(b).sub(V(a)).normalize()
 const radial=V(Math.abs(axis.y)>.94?[1,0,0]:[0,1,0])
 radial.addScaledVector(axis,-radial.dot(axis)).setLength(r)
 const top=p=>V(p).add(radial).toArray()
 rod(chrome,top(a),top(b),.04,6)
}
export function duct(piece,key,label,section,pts,r,from,to,m=seal,sys='air'){
 piece(key,label,sys,section,'Approximate path between the two assemblies.',{ends:[pts[0],pts.at(-1)],connects:[from,to]})
 line(m,pts,r,44,false,19)
 if(key==='outPipeL'||key==='outPipeR'){
  // An open sleeve between the silencer and the rolled outlet. Solid
  // hose clamps here would close the bore when viewed from the rear.
  line(soot,pts,r-.026,44,false,36)
  const [x,y,z]=pts.at(-1)
  const ring=(mat,start,finish,a,b)=>grid(mat,48,1,(t,v)=>{
   const rad=mix(a,b,v)
   return [x+rad*cos(t*tau),y+rad*sin(t*tau),z+mix(start,finish,v)]
  })
  ring(soot,0,0,r-.026,r+.009)
  ring(m,0,.184,r+.009,r+.009)
  ring(alloy,.091,.153,r+.032,r+.032)
  for(const d of [.091,.153])ring(alloy,d,d,r+.009,r+.032)
  return
 }
 for(const seg of [pts,pts.slice().reverse()]){
  const [a,b]=seg,step=Math.hypot(...a.map((x,i)=>b[i]-x))
  const at=d=>a.map((x,i)=>mix(x,b[i],d/step))
  if(key==='suction'&&a===pts.at(-1)){
   // Hose and clamp at the compressor. Cylinders here used to seal
   // off the entire opening when the surrounding pipe was ghosted.
   inletRing(m,[[.835,r-.016],[.835,r+.006],[.852,r+.011],[.997,r+.011],[1.015,r-.011]])
   inletRing(alloy,[[.925,r+.008],[.925,r+.031],[.99,r+.031],[.99,r+.008]])
   rod(chrome,[.915,5.052+r+.023,-1.623],[1,5.052+r+.023,-1.623],.039,6)
   continue
  }
  rod(m,at(.015),at(.184),r+.009,24)
  band(at(.091),at(.153),r+.009)
 }
}
function motor(g){
 const {piece,bk}=g
 const x=-.876,z=bk?1.238:1.061
 piece('block','Gen 1 · L3 DISI Turbo cylinder block','engine','engine','2,261 cc · transverse direct-injection four.',{generation:1,drawingRows:[3]})
 if(!bk)ggBlock(cast)
 else{
 box(cast,[x,4.884,z],[4.967,1.914,2.716],.323)
 for(let i=0;i<4;i++){
  cyl(cast,[x+(i-1.5)*1.019,4.141,z+.687],.664,2.749)
  for(const s of S)box(alloy,[x+(i-1.5)*1.083,4.716,z+(s>0?1.217:.363)],[.117,1.769,.276],.047)
 }
 }
 piece('sump','Oil pan and lower housing','engine','lower')
 box(alloy,[x,2.838,z+.543],[5.016,.368,1.875],.153)
 box(cast,[x-.441,2.313,z+.584],[3.896,1.123,2.039],.276)
 for(let i=0;i<9;i++)box(steel,[x-1.957+i*.381,1.763,z+.431],[.078,.087,1.438],.028)
 for(const s of S)for(let j=0;j<9;j++)stud([x-2.26+.569*j,2.635,z+.543+.812*s])
 stud([x+.995,1.751,z+1.021],'y',.131)
 piece('head','Cylinder head','engine','head')
 if(bk)box(alloy,[x,5.993,z],[5.047,1.258,3.241],.224)
 else ggHead()
 firstHead(g,duct,x,z)
 if(!bk)ggPump(g)
 gen1Section(g)
 gen1Bay(g,duct)
 if(!bk)ggDrive(g)
 piece('manifold','Intake manifold and runners','air','intake','',{drawingRows:[bk?16:8]})
 for(let j=0;j<4;j++){
  const u=x+(j-1.5)*1.043
  line(cast,[[u,5.871,z+1.439],[u,5.878,z+2.112],[u,5.499,z+2.687],[u,4.751,z+2.763],[u,4.38,z+2.172]],.328,26,false,19)
  tor(alloy,[u,5.876,z+1.853],.329,.044)
  stud([u,5.973,z+1.72])
 }
 cyl(alloy,[x+.236,4.311,z+2.52],.612,4.285,'x')
 for(const s of S)cyl(cast,[x+.236+2.116*s,4.311,z+2.52],.688,.139,'x')
 if(!bk)ggSwirl(g)
 piece('tb','Electronic throttle body','air','intake','',{drawingRows:[bk?13:6]})
 const tb=[2.414,4.311,z+2.52]
 cyl(cast,[1.933,tb[1],tb[2]],.494,1.045,'x',32)
 for(const x of [1.553,2.267,2.369])tor(chrome,[x,tb[1],tb[2]],.496,.036,'x')
 box(plastic,[1.917,4.908,tb[2]],[.677,.718,.616],.165)
 for(const s of S)stud([1.614,4.652,tb[2]+.429*s],'x')
 piece('hotManifold','Exhaust manifold','exhaust','exhaust','',{drawingRows:[bk?13:11]})
 for(let j=0;j<4;j++){
  const u=x+(j-1.5)*1.04
  line(hot,[[u,5.945,z-1.479],[u,5.88,-.891],[mix(u,-.873,.703),5.698,-1.038],[-.873,5.257,-1.361]],.239,26,false,12)
 }
 piece('snail','Turbocharger','air','intake','',{drawingRows:[bk?18:10]})
 const p=[-.879,5.052,-1.623],q=[.158,5.052,-1.623]
 for(const [a,m] of [[p,hot],[q,alloy]]){
  tor(m,a,.602,.293,'x')
  // Cast volute, flange rib and split-housing bolts.
  grid(m,68,16,(u,v)=>{
   const f=u*tau-.977,r=.222+.084*u
   return [a[0]+r*sin(tau*v),a[1]+(.595+r*cos(tau*v))*cos(f),a[2]+(.595+r*cos(tau*v))*sin(f)]
  })
  for(const s of S){
   tor(steel,[a[0]+s*.269,a[1],a[2]],.592,.027,'x')
   for(let i=0;i<8;i++){
    const t=i*pi*.25
    cyl(steel,[a[0]+s*.282,a[1]+.556*cos(t),a[2]+.556*sin(t)],.059,.088,'x',6)
   }
  }
  cyl(m,a,.579,.655,'x',36,.441)
  tor(steel,[a[0]+.327,...a.slice(1)],.442,.059,'x')
 }
 cyl(steel,[-.371,5.052,-1.623],.363,.918,'x')
 compressorMouth()
 const cx=bk?-.703:-.83,cz=bk?.925:.692
 chargeCooler(g,cx,cz)
 duct(piece,'boost','Compressor outlet hose','turbo',[[.149,5.63,-1.945],[.139,6.453,-1.95],[.394,7.269,-1.666],[.909,7.491,-1.432],[cx+1.781,7.496,cz-1.694]],.277,'snail','cooler')
 duct(piece,'cold','Charge pipe to throttle','intake',[[cx+2.042,7.423,cz+1.172],[1.985,7.474,cz+1.172],[2.739,7.017,cz+1.331],[2.802,6.155,cz+1.941],[2.91,4.888,tb[2]],[2.841,4.35,tb[2]],tb],.352,'cooler','tb')
 const u=bk?4.732:4.864,w=bk?3.674:3.978
 piece('airbox','Filter housing and intake snorkel','air',bk?'turbo':'intake','',bk?{}:{drawingRows:[1]})
 if(!bk)ggAirbox(u,w)
 else{
 box(plastic,[u,5.311,w],[2.475,1.966,2.152],.215)
 box(black,[u,6.166,w],[2.592,.217,2.237],.094)
 }
 if(!bk){
  ggInduction(g,duct,u,w)
  ggResonator(g)
  ggTrim(g);ggMount(g)
 }else{
  // The BK lid has a peaked crown.
  const lid=(a,b,d=0)=>{
   const X=a*2-1,Z=b*2-1
   const crest=Math.max(Math.abs(X-.133*Z),Math.abs(Z*.888))
   return [u+1.247*X,6.255+.925*(1-Math.min(1,crest)**1.12)+.305*(1-b)-.128*X+d,w+1.076*Z]
  }
  grid(plastic,42,42,(a,b)=>lid(a,b))
  for(const e of [0,1]){
   for(const flip of [false,true]){
    const edge=t=>flip?lid(t,e):lid(e,t)
    grid(plastic,24,3,(t,v)=>{const p=edge(t);p[1]=mix(p[1],6.168,v);return p})
    line(seal,sample(28,edge),.019,38)
   }
  }
  for(let j=0;j<9;j++)box(black,[u+1.235,5.602,w-.87+j*.217],[.092,1.063,.051],.019)
  line(seal,sample(19,t=>lid(.5+.0665*(2*t-1),t,.013)),.018,22)
  for(const s of S)box(chrome,[u+.781*s,6.224,w+1.106],[.146,.377,.096],.046)
  box(black,[u,5.949,w+1.512],[1.606,.677,1.134],.156)
  box(plastic,[u,5.967,w+2.039],[1.926,.808,.237],.097)
  box(black,[u,5.967,w+2.147],[1.709,.56,.092],.035)
  duct(piece,'suction','Air cleaner to compressor','turbo',[[u,6.302,w-.986],[u,6.303,w-1.689],[u-.298,6.53,.729],[3.227,6.604,-.419],[2.167,6.192,-1.443],[1.494,5.066,-1.625],[.833,5.052,-1.623]],.369,'airbox','snail')
  for(let j=0;j<10;j++)tor(black,[u,6.294,w-1.32-j*.074],.363,.041)
 }
 recirculation(g,duct,cx,cz)
 return p
}

function exhaust(g,source){
 const {bk,piece,code,A,R}=g
 const off=bk?-.502:-1.273
 const y=1.875,middle=[off,y,-7.83],joint=[off,y,-A+6.907]
 const front=[source[0]-.311,source[1],source[2]]
 const route=[front,[-1.625,5.05,-1.746],[-1.719,4.472,-2.495],[-1.712,2.743,-3.302],[off,2.06,-4.548],[off,y,-5.52],middle]
 duct(piece,'dump','Turbine outlet and front exhaust','exhaust',route,.311,'snail','middlePipe',tube,'exhaust')
 const cones=(a,b,r)=>{
  const at=u=>a.map((v,i)=>mix(v,b[i],u))
  rod(tube,a,at(.148),.313,30,r)
  rod(galv,at(.147),at(.852),r,30)
  rod(tube,at(.851),b,r,30,.313)
  for(const u of [.151,.208,.794,.842])rod(steel,at(u),at(u+.016),r+.016,30)
 }
 piece('precatalyst','Warm-up catalytic converter','exhaust','exhaust','',{drawingRows:[bk?12:10]})
 cones(route[2],route[3],.584)
 piece('catalyst','Three-way catalytic converter','exhaust','exhaust','',{drawingRows:[3]})
 cones(route[5],middle,.516)
 piece('middlePipe',bk?'Silencer assembly':'Middle pipe','exhaust','exhaust','',{ends:[middle,joint],connects:['dump',bk?'rearPipe':'split'],drawingRows:[bk?5:2]})
 rod(tube,middle,joint,.299,24)
 // Both pipe faces meet at the clamp. The sleeve spans the tube ends.
 cyl(galv,middle,.348,.226,'z',36)
 for(const d of S)cyl(steel,[off,y,middle[2]+d*.034],.419,.064,'z',34)
 const at=z=>[off,y,z]
 for(const [a,b] of (bk?[[-8.452,-11.788],[-14.023,-18.981]]:[[-12.423,-17.39]]))cones(at(a),at(b),.578)
 for(const z of [-8.014,-19.121]){
  cyl(steel,at(z),.452,.149,'z')
  for(const s of S){
   box(cast,[off+s*.417,y,z],[.315,.298,.168],.068)
   stud([off+s*.454,y,z+.081],'z')
  }
 }
 const bif=[0,2.35,-A-2.853]
 if(!bk){
  duct(piece,'split','Rear exhaust branch','exhaust',[joint,[off,y,-A+5.921],[-1.956,1.922,-A+2.302],[-1.99,1.94,-A-.863],[-1.45,2.1,-A-2.345],bif],.298,'middlePipe','tailPipeL',tube,'exhaust')
 }
 for(const s of bk?[1]:S){
  const letter=s>0?'L':'R'
  const tip=parts[code+'_exit'+letter].inlet
  const cx=s*(bk?4.615:5.166),cz=R+(bk?3.158:3.374),h=bk?2.688:2.727
  const pos=[cx,h,cz],p1=[cx,h,cz+1.687],p2=[tip[0],tip[1]+.04,cz-1.594]
  const path=bk?[joint,[off,y,-A+5.817],[.126,2.679,-A+3.891],[1.718,3.65,-A+1.946],[2.268,3.712,-A-.682],[3.679,3.301,cz+2.64],[cx,h,cz+2.08],p1]:
    [bif,[s*.576,2.35,bif[2]],[s*3.564,2.552,-A-3.07],[cx,h,cz+2.381],p1]
  const m='silencer'+letter
  duct(piece,bk?'rearPipe':'tailPipe'+letter,bk?'Rear pipe':'Branch pipe · '+(s>0?'left':'right'),'exhaust',path,.281,bk?'middlePipe':'split',m,tube,'exhaust')
  piece(m,(bk?'Rear silencer':'Main silencer · '+(s>0?'left':'right')),'exhaust','exhaust','',{drawingRows:[bk?5:1]})
  box(galv,pos,[2.635,1.517,3.486],.662)
  for(const d of S){
   box(steel,[cx,h,cz+d*1.377],[2.511,1.469,.069],.034)
   for(let j=0;j<3;j++)box(alloy,[cx+d*(.338+j*.241),h-.739,cz],[.067,.072,2.009],.032)
   line(steel,[[cx+d*.816,h+.073,cz],[cx+d*1.36,h+.132,cz],[cx+d*1.451,h+.693,cz]],.067,9)
   box(black,[cx+d*1.445,h+.731,cz],[.244,.339,.237],.098)
  }
  duct(piece,'outPipe'+letter,'Tailpipe · '+(s>0?'left':'right'),'exhaust',[p2,[tip[0],tip[1],mix(p2[2],tip[2],.369)],[tip[0],tip[1],mix(p2[2],tip[2],.662)],tip],.333,m,'exit'+letter,tube,'exhaust')
 }
}
export function powertrain(g){
 const turbo=motor(g)
 exhaust(g,turbo)
 emissions(g)
 if(!g.bk)ggInsulator(g)
}

function emissions({piece,bk}){
 // The service lists identify these parts individually. No connector pinout
 // or heat shield clearance has been established by the illustrations.
 const identify=(id,label,n)=>piece(id,label,'exhaust','exhaust','',{drawingRows:[n]})
 identify('manifoldGasket','Exhaust manifold gasket',bk?14:11)
 const z=bk?-.374:-.55
 for(let i=0;i<4;i++){
  const x=-.876+(i-1.5)*1.04
  tor(galv,[x,5.945,z],.259,.052)
  box(galv,[x,6.231,z],[1.063,.133,.044],.02)
  box(galv,[x,5.655,z],[1.063,.128,.044],.02)
  for(const s of S)stud([x+s*.415,6.236,z-.066],'z')
 }
 identify('heat','Exhaust manifold heat shield',bk?6:7)
 grid(galv,50,24,(u,v)=>{
  const x=(u-.5)*4.624
  return [x-.876,6.593-.046*x*x-.275*v**3+.012*cos(23*tau*u),z-.115-v*(1.028-.166*x*x)]
 })
 for(const x of [-2.547,-.165,.745])stud([x,6.593-.046*(x+.876)**2,z-.223])
 for(const [front,o,row] of [[true,[-1.599,5.027,-1.978],9],[false,[bk?-.502:-1.273,2.051,-4.922],4]]){
  identify(front?'preSensor':'postSensor',front?'Front oxygen sensor':'Rear oxygen sensor',row)
  const a=t=>[o[0]-.976*t,o[1]+.217*t,o[2]]
  rod(steel,a(.133),a(.339),.108,20)
  rod(alloy,a(.304),a(.461),.144,6)
  rod(galv,a(.453),a(.786),.087,20)
  for(let i=0;i<4;i++)rod(steel,a(.522+i*.041),a(.545+i*.041),.094,20)
  rod(seal,a(.776),a(.927),.082)
 }
}
