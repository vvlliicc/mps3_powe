import {S,curve,smooth,pi,tau,cos,sin,grid,box,cyl,tor,rod,line,mat,steel,chrome,alloy,plastic,seal,black} from '../bl/kit.js'
const zinc=mat(0x737782,.67,.449),painted=mat(0x35393e,.524,.531)
const fastener=(x,y,z)=>{
 cyl(steel,[x,y,z],.119,.055,'y',16)
 cyl(alloy,[x,y-.047,z],.084,.104,'y',6)
}
function underfloor({bk,piece,R,A}){
 // Provisional pressed panels. Keep these distinct from the BL bodyshop datums.
 const width=curve([R+.47,6.447],[R+2.01,6.806],[-A-3.52,6.138],[-A,6.102],[-A+3.65,6.136],[-A+4.993,7.939],[-10,8.05],[-6.407,7.967],[-4.187,6.707])
 const height=curve([R+.47,4.17],[-A-4,4.33],[-A-2,4.918],[-A,5.04],[-A+2.85,4.478],[-A+6.654,3.919],[-A+9.404,2.877],[-11.23,2.725],[-6.421,2.797],[-4.187,4.87])
 const Y=(x,z)=>height(z)+smooth(1-(Math.abs(x)-(bk?.616:1.276))/.866)*Math.max(0,(bk?3.748:4.081)-height(z))+.048*cos(x*4.2)
 piece('floor','Floor pan and centre tunnel','structure','spec','Illustrative sheet metal. No bodyshop datum match.')
 for(const s of S){
  grid(painted,45,90,(u,v)=>{
   const z=R+.47+(-4.187-R-.47)*v,x=s*u*width(z)
   const dome=smooth((Math.abs(x)-4.017)/.811)*smooth((3.536-Math.abs(z+A+1.082))/2.173)
   return [x,Y(x,z)+.859*dome,z]
  })
  for(const x of [2.768,3.267,3.729,4.196,6.141,6.593]){
   const length=x>5?7.07:9.45,z=-13.195
   box(painted,[s*x,2.705,z],[.263,.246,length],.103)
  }
  for(const z of [-8.4,-11.76,-15.951])box(painted,[s*4.783,2.691,z],[5.738,.213,.519],.084)
 }
 piece('rails','Longitudinal reinforcements and sills','structure','spec','Rail paths are estimates.')
 for(const s of S){
  box(zinc,[s*7.826,2.496,-A/2],[.749,.87,A-8.13],.107)
  box(painted,[s*7.974,2.118,-A/2],[.115,.712,A-8.13],.053)
  box(zinc,[s*5.026,2.556,-12.038],[.885,.698,12.164],.152)
  for(const z of [-16.218,-13.576,-9.536,-6.513])fastener(s*5.026,2.204,z)
  const p=[ [s*4.46,3.096,6.467],[s*5.088,3.731,4.787],[s*5.213,3.782,2.404],[s*5.263,4.292,1.418],[s*5.264,4.614,-2.498],[s*5.026,2.542,-6.277],[s*5.026,2.544,-17.732],[s*6.152,3.925,-21.625],[s*4.416,4.761,-A+2.49],[s*3.592,4.696,-A],[s*(bk?2.798:3.042),4.174,R+2.161],[s*(bk?2.798:3.042),4.172,R+.763] ]
  for(let i=0;i<p.length-1;i++)rod(zinc,p[i],p[i+1],i<5?.264:.344,8)
  for(const z of [-20.242,-22.63,-A+1.187,-A-1.028])fastener(s*5.166,z>-21?3.03:3.715,z)
 }
 piece('floorShield','Tunnel heat shield','structure','exhaust','Thin shield over the centre exhaust route.')
 const x=bk?-.5:-1.384
 grid(zinc,20,126,(u,v)=>[x+(u-.5)*(bk?1.767:1.384),2.793+.61*sin(pi*u)+.025*sin(tau*v*52)+(bk?0:.917*u*u*(smooth(1-Math.abs(v-.228)/.136)+smooth(1-Math.abs(v-.781)/.136))),-5.436-13.617*v])
 for(const s of S)for(const z of [-5.68,-10.077,-14.221,-18.683])fastener(x+s*(bk?.814:.66),2.812,z)
 piece('tank','Fuel tank','fuel','tank','Tank outline and clearances remain unmeasured.')
 const z=-A+6.168,span=bk?4.568:5.303
 const inner=bk?1.438:2.382
 for(const s of S){
  const x1=s>0?(bk?.798:1.123):inner
  const cx=s*(x1+5.596)/2
  box(black,[cx,3.078,z],[5.596-x1,1.501,span],.469)
  box(plastic,[cx,3.035,z],[5.793-x1,.167,span+.153],.072)
  for(const q of S)box(plastic,[cx+q*.576,2.34,z],[.416,.13,span-1.257],.058)
  cyl(steel,[cx,3.876,z+.491],.661,.202)
  tor(seal,[cx,4.006,z+.491],.519,.065,'y')
 }
 box(black,[-.213,3.981,z],[5.498,.409,span-.2],.141)
 piece('straps','Tank retaining straps','fuel','tank')
 for(const s of S){
  const x=s*(bk?3.286:3.828)
  box(zinc,[x,2.303,z],[.422,.095,span-.644],.043)
  for(const q of S){
   const outer=z+q*(span/2+.088)
   const a=[x,2.313,z+q*(span/2-.371)],b=[x,2.742,outer]
   const v=[x,3.935,outer]
   rod(zinc,a,b,.081,8)
   rod(zinc,b,v,.081,8)
   fastener(x,3.847,outer)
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
 piece('carrier','Radiator support and bumper beam','structure','bumper','Support shape is estimated.')
 for(const s of S){
  box(painted,[s*4.674,4.088,z+.476],[.588,4.765,.471],.114)
  box(zinc,[s*4.46,3.044,z+.334],[.821,.786,1.726],.136)
 }
 box(painted,[0,6.655,z+.046],[12.644,.355,.77],.122)
 box(zinc,[0,2.077,z+.226],[11.973,.367,.606],.115)
 for(let j=0;j<10;j++)fastener(-5.412+j*1.2,1.888,z+.226)
 grid(zinc,37,14,(u,v)=>[(u-.5)*12.16,3.223+.593*cos(v*tau),F-.829-(u-.5)**2*2.128+.314*sin(v*tau)])
}
export function platform(g){underfloor(g);support(g)}
