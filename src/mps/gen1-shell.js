// Stock L3 turbo installation. BK 374734827 (8, 9), GG 334911165 (4).
// The mould contours, rib spacing and recess depths are reconstructions
// from the Mazda engine photographs. Dimensions are in scene units.
import {T,S,pi,tau,sin,cos,mix,put,grid,mat,box,cyl,tor,black,chrome,steel,seal,alloy,ivory} from '../bl/kit.js'
import {relief,wingMark} from '../bl/relief.js'

const mould=mat(0x323234,.08,.49), edge=mat(0x1e1e21,.11,.46), guard=mat(0x28292e,.14,.39)
const fins=mat(0xb4b6b1,.62,.42), web=mat(0x525651,.52,.65), seat=mat(0x14151a,.07,.56)
const plating=mat(0x958672,.66,.39)
const corners=10,side=32,steps=4*(corners+side)
// Walk the straight portions at the same stations on every ring. This
// keeps the nose roll continuous where it wraps around the two corners.
function outline(w,back,front,r){
 const path=[]
 for(let j=0;j<4;j++){
  const x=(j===1||j===2?-1:1)*(w/2-r),z=j<2?front-r:back+r
  for(let i=0;i<corners;i++){
   const a=(j+i/corners)*pi/2
   path.push([x+r*cos(a),z+r*sin(a)])
  }
  for(let i=0;i<side;i++)path.push(j%2?[x+(j===1?-r:r),mix(z,front+back-z,i/side)]:[mix(x,-x,i/side),z+(j===0?r:-r)])
 }
 return path
}
function sweep(m,cx,profile,level){
 const rings=profile.map(([w,b,f,r,d])=>outline(w,b,f,r).map(([x,z])=>[cx+x,level(z)+d,z]))
 grid(m,steps,rings.length-1,(u,v)=>rings[Math.round(v*(rings.length-1))][Math.round(u*steps)%steps])
}
function face(m,cx,boundary,holes,level){
 const ring=p=>p.map(([x,z])=>new T.Vector2(x,-z))
 const shape=new T.Shape(ring(boundary))
 for(const loop of holes)shape.holes.push(new T.Path(ring(loop)))
 const geo=new T.ShapeGeometry(shape),a=geo.attributes.position
 for(let i=0;i<a.count;i++){
  const z=-a.getY(i)
  a.setXYZ(i,cx+a.getX(i),level(z),z)
 }
 geo.computeVertexNormals()
 put(m,geo)
}

export function coreMatrix(cx,cz){
 // Two headers, longitudinal flat tubes and a single folded fin strip
 // between neighbours. The guard lifts off with the shroud, never the core.
 for(const s of S)box(alloy,[cx,7.904,cz+s*1.627],[3.391,.064,.117],.016)
 for(let i=0;i<=24;i++){
  const x=cx+(i-12)*.137
  box(fins,[x,7.915,cz],[.055,.051,3.223],.011)
  if(i<24)grid(web,85,1,(u,v)=>[x+.026+.085*v,7.898+.026*(Math.round(u*85)%2),cz-1.59+3.18*u])
 }
}
function lattice(cx,cz){
 // The Mazda 6 engine photograph and the Mazda 3 cutaway show staggered
 // rows with short straight links. Each link meets the crests of two ribs.
 // The cell pitch is estimated. Keep the matrix visible through the openings.
 const n=9,rows=20,pitch=3.22/rows,span=3.504,rise=.052
 const profile=[[-.016,8.012],[-.016,8.064],[-.011,8.073],[.011,8.073],
  [.016,8.064],[.016,8.012],[-.016,8.012]]
 for(let j=0;j<=rows;j++){
  const sign=j%2?-1:1
  const z=cz+pitch*(j-rows/2)
  grid(guard,n*8,6,(u,v)=>{
   const [off,y]=profile[Math.round(6*v)]
   const wave=1-4*Math.abs(u*n-Math.round(u*n))
   return [cx+span*(u-.5),y,z+sign*rise*wave+off]
  })
  if(j===rows)break
  for(let i=0;i<n-(j%2===0?1:0);i++){
   const x=cx+span*((i+(sign>0?1:.5))/n-.5)
   box(guard,[x,8.042,z+pitch/2],[.031,.06,pitch-2*rise+.016])
  }
 }
}
function well(x,z,level){
 const rows=[[.204,.335,.0,0],[.19,.32,-.018,0],[.169,.243,-.071,-.028],[.139,.139,-.141,-.063],[.124,.124,-.146,-.063]]
 const point=(i,u)=>{
  const [a,b,h,k]=rows[i],t=u*tau,p=z+k+b*sin(t)
  return [x+a*cos(t),mix(level(p),level(z),Math.min(1,i/3))+h,p]
 }
 grid(edge,40,4,(u,v)=>point(Math.round(v*4),u))
 const y=level(z)-.147
 cyl(seat,[x,y,z-.063],.13,.016,'y',36)
 cyl(steel,[x,y+.015,z-.063],.097,.022,'y',32)
 tor(plating,[x,y+.03,z-.063],.077,.008,'y',24)
 cyl(plating,[x,y+.04,z-.063],.064,.041,'y',6)
 cyl(edge,[x,y+.061,z-.063],.038,.005,'y',6)
 return Array.from({length:40},(_,i)=>point(0,i/40).filter((_,j)=>j!==1))
}

export function chargeShell(bk,cx,cz){
 const rear=bk?-1.789:-2.181,nose=bk?4.887:4.996,w=bk?4.174:4.273
 const slope=bk?.21:.234,start=cz+1.829,level=z=>8.238-slope*Math.max(0,z-start)
 const back=cz-1.687,front=cz+1.687
 const holes=S.map(s=>well(cx+s*(w/2-.346),nose-.908,level).map(([x,z])=>[x-cx,z]))
 // Split the upper skin at the tangent line so the grille surround stays
 // horizontal and the recessed screw pockets follow the sloping nose.
 const perimeter=outline(w,rear,nose,.269)
 const ends=[[-w/2,start],[w/2,start]]
 const section=fore=>perimeter.flatMap(([x,z],i)=>{
  const next=perimeter[(i+1)%steps][1],pts=(z>start)===fore?[[x,z]]:[]
  if((z>start)!==(next>start))pts.push(ends[x>0?1:0])
  return pts
 })
 face(mould,cx,section(false),[outline(3.653,back-.042,front+.042,.147)],level)
 face(mould,cx,section(true),holes,level)
 sweep(edge,cx,[[3.653,back-.042,front+.042,.147,0],[3.588,back,front,.134,-.018],[3.542,back+.021,front-.021,.113,-.042],
  [3.467,back+.046,front-.046,.083,-.139],[3.449,back+.056,front-.056,.075,-.24],
  [3.43,back+.063,front-.063,.071,-.328]],level)
 lattice(cx,cz)
 sweep(mould,cx,[[w,rear,nose,.269,0],[w+.073,rear-.038,nose+.037,.296,-.008],
  [w+.142,rear-.071,nose+.066,.31,-.034],[w+.191,rear-.099,nose+.088,.337,-.095],
  [w+.228,rear-.122,nose+.116,.344,-.168],[w+.267,rear-.135,nose+.135,.353,-.192]],level)
 sweep(edge,cx,[[w+.267,rear-.135,nose+.135,.353,-.192],[w+.409,rear-.204,nose+.205,.386,-.205],
  [w+.432,rear-.218,nose+.219,.394,-.19],[w+.497,rear-.245,nose+.248,.418,-.188],
  [w+.537,rear-.261,nose+.264,.426,-.211],[w+.552,rear-.272,nose+.277,.434,-.242],
  [w+.552,rear-.272,nose+.277,.434,-.295],[w+.503,rear-.252,nose+.255,.406,-.334]],level)
 sweep(seat,cx,[[w+.503,rear-.252,nose+.255,.406,-.334],[w+.406,rear-.204,nose+.205,.386,-.362],
  [w+.337,rear-.164,nose+.165,.364,-.357]],level)
 // The openings under the guide accommodate the turbo and throttle elbows.
 for(const s of S){
  if(bk){
   box(seal,[cx+2.087*s,s<0?7.746:7.662,cz-(s>0?.323:0)],[.143,s<0?.474:.642,s>0?1.579:3.954],.062)
   box(seal,[cx-(s<0?.793:.057),7.663,cz+s*1.981],[s<0?2.602:4.114,.611,.157],.078)
  }else{
   box(seal,[cx+2.344*s,7.739,s>0?.026:1.283],[.153,.557,s>0?1.809:5.141],.069)
   box(edge,[cx+2.277*s,7.551,3.352],[.23,.735,1.474],.114)
   box(edge,[cx-(s<0?.534:0),7.497,s<0?-1.247:3.975],[s<0?3.698:4.391,.552,.172],.086)
  }
  box(edge,[cx+1.864*s,7.929,cz-.3],[.389,.128,2.651],.058)
 }
 const badgeZ=(rear+back)/2
 cyl(edge,[cx,8.242,badgeZ],.347,.012,'y',56)
 wingMark(chrome,[cx,8.26,badgeZ],bk?.835:.854)
 const textZ=nose-.886
 relief(ivory,'MZR 2.3 DISI TURBO',[cx,level(textZ)+.012,textZ],.148,bk?2.678:2.697,'y',.014,.046,0,Math.atan(slope))

 // The lower side guide has its own seal and two short bridges. Its
 // footprint follows the return hose and stops short of the air cleaner.
 const width=bk?1.257:1.397,x=cx+(w+.552+width)/2+.041
 const b=bk?.28:-.023,f=nose+.091,top=z=>8.104-.109*Math.max(0,z-2.85)
 face(mould,x,outline(width-.16,b+.08,f-.08,.095),[],top)
 sweep(mould,x,[[width-.16,b+.08,f-.08,.095,0],[width-.075,b+.035,f-.035,.125,-.009],
   [width-.023,b+.013,f-.013,.147,-.042],[width,b,f,.156,-.134]],top)
 sweep(seat,x,[[width,b,f,.156,-.134],[width+.019,b-.01,f+.01,.166,-.147],
   [width+.019,b-.01,f+.01,.166,-.194],[width-.042,b+.019,f-.019,.14,-.227]],top)
 for(const z of [b+.462,f-.45])box(seal,[x-width/2-.027,top(z)-.114,z],[.235,.162,.324],.048)
}
