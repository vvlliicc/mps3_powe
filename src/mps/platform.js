import {S,curve,smooth,pi,tau,cos,sin,grid,box,cyl,tor,rod,line,mat,steel,chrome,alloy,plastic,seal,black} from '../bl/kit.js'
import {bkRadiatorPorts} from './bk-cooling.js'
const zinc=mat(0x737782,.67,.449),painted=mat(0x35393e,.524,.531)
const fastener=(x,y,z)=>{
 cyl(steel,[x,y,z],.119,.055,'y',16)
 cyl(alloy,[x,y-.047,z],.084,.104,'y',6)
}
// GG saddle tank. Form the perimeter around each service opening so the
// pump and float hardware sit in a cavity rather than a solid slab.
function cell(x,z,w,d){
 const p=(u,y,r,t=1)=>{
  const a=tau*u,c=cos(a),s=sin(a),k=Math.pow((Math.abs(c)/(w-r))**6+(Math.abs(s)/(d-r))**6,-1/6)
  return [x+c*(.574+(k-.574)*t),y,z+s*(.574+(k-.574)*t)+.491*(1-t)]
 }
 // An opening on the inboard shoulder joins each cell to the raised
 // bridge. The inner line can pass through without piercing the tank skin.
 const mid=x<0?0:.5
 const top=(u,v)=>p(u,3.829-.093*v*v,.179,v)
 grid(black,64,7,(u,v)=>top(mid+(4+64*u)/72,v))
 grid(black,8,3,(u,v)=>top(mid+(u-.5)/9,v*.31))
 grid(black,8,2,(u,v)=>top(mid+(u-.5)/9,.81+v*.19))
 for(const [s,radial] of [[1,true],[-1,true],[-1,false]])grid(black,8,2,(u,v)=>{
  const q=top(mid+(radial?s*.5:u-.5)/9,radial?.31+.5*u:.56+s*.25)
  return [q[0],q[1]+v*(4.128-q[1]),q[2]]
 })
 for(const [y,a,Y,b] of [[3.736,.179,3.599,.046],[3.599,.046,3.381,0],[3.381,0,2.759,0],[2.759,0,2.501,.072],[2.501,.072,2.328,.318]])
  grid(black,72,1,(u,v)=>p(u,y+(Y-y)*v,a+(b-a)*v))
 grid(black,72,6,(u,v)=>p(u,2.328,.318,v),true)
 cyl(black,[x,2.33,z+.491],.578,.018,'y',72)
 grid(plastic,72,2,(u,v)=>p(u,2.963+.16*v,-.077))
 for(const y of [2.963,3.123])grid(plastic,72,1,(u,v)=>p(u,y,-.077*v))
 tor(plastic,[x,3.826,z+.491],.581,.044,'y',60)
}
function underfloor({bk,piece,R,A}){
 // Provisional pressed panels. Keep these distinct from the BL bodyshop datums.
 const width=curve([R+.47,6.447],[R+2.01,6.806],[-A-3.52,6.138],[-A,6.102],[-A+3.65,6.136],[-A+4.993,7.939],[-10,8.05],[-6.407,7.967],[-4.187,6.707])
 const height=curve([R+.47,4.17],[-A-4,4.33],[-A-2,4.918],[-A,5.04],[-A+2.85,4.478],[-A+6.654,3.919],[-A+9.404,2.877],[-11.23,2.725],[-6.421,2.797],[-4.187,4.87])
 const z=-A+6.168,span=bk?4.568:5.303
 const Y=(x,d)=>{
  const h=height(d)
  const tunnel=smooth(1-(Math.abs(x)-(bk?.616:1.276))/.866)*Math.max(0,(bk?3.748:4.081)-h)
  const recess=smooth((span/2+1.29-Math.abs(d-z))/.818)*smooth((6.261-Math.abs(x))/.421)
  return Math.max(h+tunnel,h+recess*Math.max(0,4.41-h))+.048*cos(x*4.2)
 }
 piece('floor','Floor pan and centre tunnel','structure','spec','Illustrative sheet metal. No bodyshop datum match.')
 for(const s of S){
  const panel=(u,v)=>{
   const rear=R+.62+.742*smooth((u-.513)/.452)+(bk?.784:.669)*smooth((u-.681)/.319)
   const z=rear+(-4.187-rear)*v,x=s*u*((bk?Math.min(8.066,width(z)):width(z))-.411*smooth((1.31-Math.abs(z+A+1.084))/.708))
   const dome=smooth((Math.abs(x)-4.017)/.811)*smooth((3.536-Math.abs(z+A+1.082))/2.173)
   return [x,Y(x,z)+.859*dome,z]
  }
  if(bk)grid(painted,45,90,panel)
  else if(s<0){
   // Toe board opening. Keep the surrounding grid stations fixed.
   grid(painted,45,86,(u,v)=>panel(u,86*v/90))
   grid(painted,6,4,(u,v)=>panel(6*u/45,(86+4*v)/90))
   grid(painted,35,4,(u,v)=>panel((10+35*u)/45,(86+4*v)/90))
   const rim=t=>{
    const a=tau*t,k=2/Math.max(Math.abs(cos(a)),Math.abs(sin(a)))
    return panel((8+k*cos(a))/45,(88+k*sin(a))/90)
   }
   grid(painted,48,5,(u,v)=>{
    const [x,,d]=rim(u),r=.155,a=tau*u
    const i=x*v+(-1.291-r*cos(a))*(1-v),j=d*v+(-4.943+r*sin(a))*(1-v)
    return [i,Y(i,j),j]
   })
  }
  else{
   // Form the pump service opening under the left rear seat. Boundaries
   // share the vertex stations of the adjoining floor patches.
   const z=(i,j)=>panel(i/45,j/90)[2]
   const edge=(x,t)=>[x,Y(x,t),t]
   grid(painted,16,90,(u,v)=>panel(u*16/45,v))
   grid(painted,23,90,(u,v)=>panel((22+23*u)/45,v))
   grid(painted,6,45,(u,v)=>panel((16+6*u)/45,45*v/90))
   grid(painted,6,42,(u,v)=>panel((16+6*u)/45,(48+42*v)/90))
   // Close the narrow return around the service cover with its own lip.
   for(const i of [16,22])grid(painted,1,3,(u,v)=>{
    const t=45+3*v,pt=panel(i/45,t/90)
    const x=pt[0]+u*(3.36+(i===16?-.52:.52)-pt[0])
    return edge(x,z(i,t))
   })
  }
  // The sheet turns up inboard of the damper and meets its upper mount.
  const top=bk?7.653:7.028
  box(painted,[s*5.603,(top+5.725)/2,-A-1.043],[.171,top-5.725,.749],.063)
  box(painted,[s*5.926,top+.097,-A-1.043],[.811,.223,.816],.085)
  for(const d of [-.28,.28])fastener(s*6.011,top+.208,-A-1.043+d)
  for(const x of [2.768,3.267,3.729,4.196,6.141,6.593]){
   const length=x>5?7.07:8.29,z=-13.195
   box(painted,[s*x,2.705,z],[.263,.246,length],.103)
  }
  for(const z of [-8.4,-11.76,-15.951])box(painted,[s*4.783,2.691,z],[5.738,.213,.519],.084)
 }
 piece('rails','Longitudinal reinforcements and sills','structure','spec','Rail paths are estimates.')
 for(const s of S){
  // Keep the BK sill reinforcement inside the tapered outer rocker.
  box(zinc,[s*(bk?7.726:7.826),2.496,-A/2],[.749,.87,A-8.13],.107)
  box(painted,[s*(bk?7.905:7.974),2.118,-A/2],[.115,.712,A-8.13],.053)
  box(zinc,[s*5.026,2.556,-11.251],[.885,.698,10.59],.152)
  for(const z of [-16.218,-13.576,-9.536,-6.513])fastener(s*5.026,2.204,z)
  const p=[ ...(bk?[[s*5.957,3.096,7.672],[s*5.949,3.163,6.355]]:[[s*4.46,3.096,6.467]]),[s*5.088,3.731,4.787],[s*5.213,3.782,2.404],[s*5.263,4.292,1.418],[s*5.264,4.614,-2.498],[s*5.026,2.542,-6.277],[s*5.026,2.544,-16.257],[s*6.13,2.862,-17.553],[s*5.939,3.524,-21.625],[s*5.884,3.774,-23.423],[s*4.416,4.761,-A+2.49],[s*3.592,4.696,-A],[s*(bk?2.798:3.042),4.174,R+2.161],[s*(bk?2.798:3.042),4.172,R+.763] ]
  for(let i=0;i<p.length-1;i++)rod(zinc,p[i],p[i+1],i<5?.264:p[i][2]<=-17.553&&p[i][2]>-24?.186:.344,8)
  for(const [x,y,z] of p.slice(7,-1))fastener(x,y-(z<=-17.553&&z>-24?.163:.308),z)
 }
 piece('floorShield','Tunnel heat shield','structure','exhaust','Thin shield over the centre exhaust route.')
 const x=bk?-.5:-1.384
 grid(zinc,20,126,(u,v)=>[x+(u-.5)*(bk?1.767:1.384),2.793+.61*sin(pi*u)+.025*sin(tau*v*52)+(bk?0:.917*u*u*(smooth(1-Math.abs(v-.228)/.136)+smooth(1-Math.abs(v-.781)/.136))),-5.436-13.617*v])
 for(const s of S)for(const z of [-5.68,-10.077,-14.221,-18.683])fastener(x+s*(bk?.814:.66),2.812,z)
 piece('tank','Fuel tank','fuel','tank','Tank outline and clearances remain unmeasured.')
 const inner=bk?1.438:2.382
 for(const s of S){
  const x1=s>0?(bk?.798:1.123):inner
  const cx=s*(x1+5.596)/2
  if(!bk){
   cell(cx,z,(5.596-x1)/2,span/2)
   for(const q of S)box(plastic,[cx+q*.576,2.34,z],[.416,.13,span-1.257],.058)
   continue
  }
  box(black,[cx,3.078,z],[5.596-x1,1.501,span],.469)
  box(plastic,[cx,3.035,z],[5.793-x1,.167,span+.153],.072)
  for(const q of S)box(plastic,[cx+q*.576,2.34,z],[.416,.13,span-1.257],.058)
  cyl(steel,[cx,3.876,z+.491],.661,.202)
  tor(seal,[cx,4.006,z+.491],.519,.065,'y')
 }
 if(bk)box(black,[-.213,3.981,z],[5.498,.409,span-.2],.141)
 else{
  box(black,[-.356,4.125,z],[6.342,.121,span-.2],.052)
  box(black,[-.63,3.831,z],[3.588,.062,span-.2],.033)
  for(const s of S)box(black,[-.45,3.909,z+s*(span/2-.189)],[4.84,.362,.179],.078)
 }
 piece('straps','Tank retaining straps','fuel','tank')
 for(const s of S){
  const x=s*(bk?3.286:3.828)
  box(zinc,[x,2.303,z],[.422,.095,span-.644],.043)
  for(const q of S){
   const outer=z+q*(span/2+.088)
   const a=[x,2.313,z+q*(span/2-.371)],b=[x,2.742,outer]
   const v=[x,Y(x,outer)+.062,outer]
   rod(zinc,a,b,.081,8)
   rod(zinc,b,v,.081,8)
   fastener(x,v[1]-.113,outer)
  }
 }
}
function support({bk,piece,F}){
 const z=F-2.337
 piece('rad','Radiator and end tanks','cooling','radiator')
 box(steel,[0,4.44,z],[10.51,4.301,.406],.087)
 for(const s of S){
  box(black,[s*5.386,4.46,z],[.46,4.61,.616],.177)
  for(let i=0;i<12;i++)box(plastic,[s*5.281,2.443+i*.354,z+.207],[.392,.136,.276],.035)
  box(alloy,[0,4.442+s*2.123,z],[10.492,.132,.514],.054)
 }
 for(let i=0;i<58;i++)box(alloy,[0,2.423+.07*i,z+.216],[10.335,.025,.044])
 if(bk)bkRadiatorPorts(z)
 piece('carrier','Radiator support and bumper beam','structure','bumper','Support shape is estimated.')
 for(const s of S){
  if(bk)box(zinc,[s*5.192,3.061,z+.637],[1.673,.627,.451],.112)
  box(painted,[s*4.674,4.088,z+.476],[.588,4.765,.471],.114)
  box(zinc,[s*4.46,3.044,z+.579],[.821,.786,1.326],.136)
 }
 // The upper tie folds back across each end tank to leave a pocket
 // behind the headlamp. Preserve the straight seat over the fan frame.
 box(painted,[0,bk?6.816:6.781,z+.046],[10.88,bk?.355:.285,.77],.122)
 for(const s of S){
  const point=(u,t,r=1)=>{
   const a=tau*t,turn=smooth(u),edge=n=>Math.sign(n)*Math.pow(Math.abs(n),.54)
   return [s*(5.295+.786*u),(bk?6.816:6.781)+(bk?.1775:.1425)*r*edge(sin(a))-.098*turn,
    z+.046+.385*r*edge(cos(a))-(bk?.714:.94)*turn]
  }
  grid(painted,28,28,point)
  for(const u of [0,1])grid(painted,28,3,(t,r)=>point(u,t,r))
 }
 box(zinc,[0,2.077,z+.226],[11.973,.367,.606],.115)
 for(let j=0;j<10;j++)fastener(-5.412+j*1.2,1.888,z+.226)
 // The ends of the BK beam turn inboard of the fog lamp recesses.
 grid(zinc,37,14,(u,v)=>[(u-.5)*12.16,3.223+.593*cos(v*tau),F-.829-(u-.5)**2*2.128+.314*sin(v*tau)-(bk?.438*(2*u-1)**6:.663*(2*u-1)**4)])
}
export function platform(g){underfloor(g);support(g)}
