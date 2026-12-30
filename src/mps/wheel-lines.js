import {T,V,mat,cyl,tor,rod,line,seal,steel,alloy} from '../bl/kit.js'

// The port faces and destination wheels follow HU/CM diagrams 629776309
// (BK) and 189602507 (GG). Intermediate bends and crimp positions are a
// static reconstruction, not a pipe forming pattern. +X is vehicle left.
const pipe=mat(0xa49b82,.75,.29),nickel=mat(0xacb0ac,.77,.27)
pipe.name='brake_tube'
const hardRadius=.024, hoseRadius=.052
const corners=['FL','FR','RL','RR']

// Chamfer each control corner along the adjacent straight sections. This
// keeps the long underfloor runs straight and the union axes tangent.
function formed(points){
 const path=new T.CurvePath()
 let last=V(points[0])
 const straight=p=>{path.add(new T.LineCurve3(last,p));last=p}
 for(let i=1;i<points.length-1;i++){
  const a=V(points[i-1]),b=V(points[i]),c=V(points[i+1])
  const trim=Math.min(.48,a.distanceTo(b)*.42,c.distanceTo(b)*.42)
  const before=b.clone().addScaledVector(a.sub(b).normalize(),trim)
  const after=b.clone().addScaledVector(c.sub(b).normalize(),trim)
  straight(before)
  path.add(new T.QuadraticBezierCurve3(before,b,after))
  last=after
 }
 straight(V(points.at(-1)))
 // Resample by distance but retain the end caps independently of length.
 const count=Math.ceil(path.getLength()/.075)
 const p=Array.from({length:count+1},(_,i)=>path.getPoint(i/count).toArray())
 line(pipe,p,hardRadius,count,false,10)
}

function bkOutlets(){
 return {
  FL:[[-4.739,6.926,-2.756],[-4.739,7.15,-2.756],[-4.739,7.15,-3.172],[-4.16,7.15,-3.172],[-3.728,7.15,-3.172],[-3.74,5.49,-3.111]],
  FR:[[-4.413,6.926,-2.756],[-4.413,7.08,-2.756],[-4.413,7.08,-3.044],[-5.654,7.08,-3.044],[-5.654,5.23,-3.044]],
  RL:[[-4.192,6.715,-2.089],[-4.192,6.715,-1.696],[-5.551,6.715,-1.696],[-5.551,5.11,-2.193]],
  RR:[[-4.96,6.715,-2.089],[-4.96,6.715,-1.833],[-5.708,6.715,-1.833],[-5.708,5.13,-2.31]]
 }
}
function ggOutlets(){
 const paths={}
 for(const [i,corner] of ['FL','RR','RL','FR'].entries()){
  const x=[-5.916,-5.668,-5.314,-5.066][i],h=6.998+.09*i
  const u=-5.058+.115*i,w=-5.766+.134*i
  paths[corner]=[[x,6.724,4.11],[x,h,4.11],[w,h,3.511],[w,h,2.91],[w,5.996,2.915],[u,5.998,2.031],[u,5.998,-1.827],[u,corner==='FL'?5.594:corner==='FR'?5.95:5.581,-2.32]]
 }
 return paths
}
function frontPipe(bk,left){
 const z=bk?-3.16:-3.506
 if(left)return [[-3.5,5.43,z],[-2,5.43,z],[.29,5.43,z],[2.716,5.43,z],[4.847,5.43,z],[5.879,5.35,z],[5.879,5.11,-2.556],[6.122,5.11,-2.556]]
 return [[-5.534,bk?5.198:5.847,-2.837],[-5.879,5.11,-2.556],[-6.122,5.11,-2.556]]
}
function rearPipe(bk,left,A){
 const crossing=left===bk,d=crossing?0:.162,side=bk?-1:1,x=side*(5.83+d)
 const y=bk?4.112:4.211,z=-A+(bk?3.056:3.054)
 const out=side*(6.452+d),run=bk?[]:[
   [-4.282,5.23-d,-2.884],[-3.892,5.23-d,-3.506],[-.12,5.23-d,-3.506],
   [2.553,5.23-d,-3.506],[4.822,5.23-d,-3.506],[x,4.99-d,-3.506+d]]
 const floor=[...run,[x,4.581,bk?-3.287:-3.584+d],[x,3.53,-4.007],[x,2.413,-5.896],[x,2.413,-16.15],[out,2.415,-18.146],[out,2.535,-21.148],[out,3.018,-21.793],[side*(5.79+d),3.121,-22.362]]
 if(crossing)floor.push([side*5.79,bk?3.123:2.787,z],[side*(bk?5.092:4.613),bk?3.164:2.765,z],[side*(bk?4.497:3.732),y,z],[-side*4.497,y,z],[-side*5.319,3.212,z],[-side*6.19,3.21,z])
 const s=left?1:-1
 return [...floor,[s*6.25,(!bk&&left)?2.93:3.198,-A+2.716],[s*6.235,3.944,-A+2.324],[s*6.046,4.496,-A+.682],[s*6.296,4.496,-A+.682]]
}
function coupling(start,axis){
 const p=d=>start.map((v,i)=>v+axis[i]*d)
 rod(nickel,p(-.152),p(-.05),.064,6)
 rod(steel,p(-.068),p(-.019),.083,20)
 rod(alloy,p(-.024),p(.044),.081,6)
 rod(nickel,p(.036),p(.19),.064,24)
 for(const d of [.056,.096,.161])rod(steel,p(d),p(d+.012),.069,22)
}
export function wheelLines({piece,bk,A,spec}){
 const initial=bk?bkOutlets():ggOutlets()
 for(const key of corners){
  const front=key[0]==='F',left=key[1]==='L',s=left?1:-1
  const corner=(front?'front ':'rear ')+(left?'left':'right')
  const route=initial[key].concat(front?frontPipe(bk,left):rearPipe(bk,left,A))
  const start=route[0],joint=route.at(-1),axle=front?0:1
  const r=spec.brakes[axle]/200-.174
  const clock=front||!bk?1.42:-1.42
  const end=[s*(spec.track[axle]/200-(front?.098:.033)),3.2535+r*Math.cos(clock),(front?0:-A)+r*Math.sin(clock)]
  const [x,y,z]=end
  const at=d=>[x-s*d,y,z]
  const hose=[joint,[joint[0]+s*.23,joint[1],joint[2]],...(front?
    [[s*6.383,4.784,-2.194],[s*6.414,4.383,-1.48],[s*7.086,4.456,-.757],[s*7.115,4.359,.48],[s*6.843,3.967,1.31]]:!bk?
    [[s*6.509,4.398,-A+.797],[s*6.533,4.186,-A+1.49],[s*6.953,3.888,-A+1.563]]:
    [[s*6.433,4.371,-A+.251],[s*6.462,4.204,-A-.428],[s*6.772,3.911,-A-.944]]),
   [x-s*.438,y+.215,z],at(.325),at(.084)]
  piece('brakeLine'+key,'DSC to '+corner+' caliper','hydraulics','absHydraulic',
   'Wheel outlet, rigid pipe, flexible hose and caliper fitting. The outlet follows the service drawing. Bends, brackets and flex travel need vehicle measurements.',
   {connects:['dsc','caliper'+key],ends:[start,end],drawingRows:[2],wheelCircuit:key})
  formed(route)
  const axis=bk&&!front?'z':'y'
  const union=offset=>start.map((v,i)=>v+(i===(axis==='z'?2:1)?offset:0))
  cyl(nickel,union(.036),.1/Math.sqrt(3),.094,axis,6)
  cyl(steel,union(.082),.035,.032,axis,20)
  if(!front&&!bk){
   // GG conventional brake location, item 6. Depict the two unions
   // independently. No section of the internal passages is available.
   const j=left?5.068:5.23
   cyl(steel,[.637,j,-3.506],.068,.202,'x',16)
   for(const f of [-1,1])cyl(nickel,[.637+f*.137,j,-3.506],.062,.097,'x',6)
  }
  coupling(joint,[s,0,0])
  line(seal,hose,hoseRadius,64,false,12)
  rod(nickel,at(.268),at(.086),.068,22)
  for(const d of [.14,.18,.246])tor(steel,at(d),.068,.006,'x',20,6)
  cyl(steel,at(.048),.117,.11,'x',24)
  cyl(alloy,at(.123),.091,.072,'x',6)
 }
}
