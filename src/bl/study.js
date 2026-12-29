// Scale study derived from "Mazda 3 MPS" by fedotbegimot,
// https://www.thingiverse.com/thing:4806492 CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/).
// Adapted axes, scale, crease normals, finishes and wheel set. Separate from the service model.
import {T,part,put,paint,mat,steel,chrome,piano,black,grid,cos,sin,tau,sample,line,amber,S} from './kit.js'
import surface from './surface.json'
part('ref2010','BL body · 2010','Separate body for visual comparison. Front lip BaysonR. The printable shell is a single mesh. Author fedotbegimot, CC BY 4.0. Rescaled, materials and wheels.','body',{spare:true,manual:'https://www.thingiverse.com/thing:4806492'})
const palette=[paint,mat(0x152131,.28,.157),piano,mat(0x374049,.57,.125),mat(0xa30810,.623,.179),black,chrome]
const bin=q=>Uint8Array.from(atob(q),c=>c.charCodeAt(0)).buffer
const p=new Int16Array(bin(surface.v)),n=new Int8Array(bin(surface.n)),idx=p.length<65536*3?new Uint16Array(bin(surface.i)):new Uint32Array(bin(surface.i))
let k=0
for(const [j,num] of surface.count.entries()){
 const pos=[],norm=[],ii=[],map=new Map()
 for(let visit=0;visit<3*num;visit++){
  const a=idx[k++],i=a*3
  if(!map.has(a)){
   map.set(a,pos.length/3);pos.push(p[i]*.001,p[i+1]*.001,p[i+2]*.001-12)
   norm.push(n[i]/127,n[i+1]/127,n[i+2]/127)
  }
  ii.push(map.get(a))
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('normal',new T.Float32BufferAttribute(norm,3));geo.setIndex(ii)
 put(palette[j],geo)
}
// Local curved coordinates, fitted to the bilateral glass and headlight patches.
const optic=mat(0x253441,.65,.096),mirror=mat(0x90969b,.679,.148)
const mapXYZ=(x,l,h)=>[x*2.214,1.108+h*2.255,(l-9.81)*2.225]
function screen(x,l,o=.032){
 const u=l-7
 return mapXYZ(x,l,4.66915-.480106*u-.030083*u*u+.004398*u**3-.037551*x*x-.000727*x**4-.005891*u*x*x-.00006972*(u*x)**2+o)
}
for(let s of S){
 let centre=1.282*s
 line(black,sample(24,t=>{const x=centre+2.19*(t-.5);return screen(x,8.761-.096*x*x-.082*t)}),.043,32)
 line(black,[screen(centre+.61,8.915-.067*(centre+.61)**2),screen(centre+.35,8.739-.081*(centre+.35)**2,.067),screen(centre,8.717-.096*centre**2,.066)],.047,14)
 const lens=(u,v,o=0)=>{
  const w=.192454+.027449*u-.079964*v+.389587*u*v-.210027*u*u-.86899*v*v-.144886*u**3-.61697*v**3+.1775016*u*u*v+.447206*v*v*u+.013455*u**4+.041+o
  return mapXYZ(s*(2.827+.814*u-.325*v+.481*w),12.325-.58*u-.457*v+.676*w,2.529+.83*v+.56*w)
 }
 for(let [u,v,r] of [[.349,.081,.336],[-.385,-.169,.237]]){
  const fn=(t,R,O)=>lens(u+R*cos(t*tau),v+R*sin(t*tau),O)
  for(let [a,b,h,j,m] of [[1,.958,0,.012,piano],[.958,.885,.012,.035,mirror],[.885,.79,.035,.03,black],[.79,.717,.03,.058,chrome],[.717,.577,.058,.031,steel],[.577,.542,.031,.035,black],[.542,.02,.035,.102,optic]])
   grid(m,45,3,(x,y)=>fn(x,r*(a+(b-a)*y),h+(j-h)*y))
 }
 line(amber,[lens(.924,.623),lens(1.083,.679),lens(1.303,.747)],.049,13)
}
