// Service side of the original lamp assemblies, in body coordinates.
// BK B3E0918W999 / W117 and GG C6U918ZW003 / A6E8112W119.
// The drawings give the component order. Boss centres, pitches and
// cut-out depths are reconstructed, not body repair measurements.
import {S,pi,tau,cos,sin,mix,mat,grid,box,cyl,tor,rod} from '../bl/kit.js'
const finish=(name,colour,metal=.12,rough=.44)=>mat(colour,metal,rough,{name:'Rear service '+name})
const cast=finish('base',0x32363e),root=finish('neck',0x24262c)
const rubber=finish('gasket',0x101215,.01,.72),socket=finish('socket',0x606468)
const ivory=finish('plug',0xb9b4a1),spring=finish('latch',0x656875)
const well=finish('insulator',0x14161b),gold=finish('terminal',0xc49b55,.64,.29)
const amber=finish('yellow plug',0xe2ab30),grey=finish('grey plug',0x7e878d)
const stud=finish('stud',0x626773,.63,.42),nut=finish('nut',0xb0b3b6,.79,.28)
const tab=finish('bracket',0x989ea5,.71,.35),foot=finish('toe',0x868d95,.67,.28)
const washer=finish('washer',0x53565c,.58,.41)
const jacket=Object.fromEntries(Object.entries({L:0x337fd1,B:0x16171b,G:0x31a574,R:0xde4341,LG:0x89c865,O:0xe59542,Y:0xf5c62b,W:0xe0e1db})
 .map(([k,v])=>[k,finish('seal '+k,v)]))

// Keep the exact sampling of the painted lower bumper, including the
// exhaust cut-outs. Replace only the rectangles behind the lamp beds.
// The two holes on each side are separated by the lid return.
export function rearPanel(g,face){
 const n=g.bk?102:91,m=g.bk?74:61
 const u=i=>.5+i/(2*n)
 const rect=(x0,x1,y0,y1)=>grid(g.color,x1-x0,y1-y0,(a,b)=>face(u(mix(x0,x1,a)),mix(y0,y1,b)/m))
 const i0=g.bk?32:28,i1=g.bk?42:43,i2=g.bk?51:49,i3=g.bk?78:71
 const row=g.bk?52:41,last=g.bk?65:53
 rect(-n,n,0,row)
 rect(-n,n,last,m)
 const lo=g.bk?7.665:7.515,hi=g.bk?8.617:8.322
 const point=(i,k,r)=>g.end(-1,sin(.5*pi*i/n),k?hi-r:lo+r)
 const edge=(i,k,r,v)=>{
  const q=face(u(i),(k?last:row)/m),p=point(i,k,r)
  return p.map((x,j)=>mix(x,q[j],v))
 }
 // Use the exact same four transition rows, six bore rows and four
 // return rows on the solid strips as on both walls of each opening.
 for(const [a,b] of [[-n,-i3],[-i2,-i1],[-i0,i0],[i1,i2],[i3,n]]){
  for(const k of [0,1])grid(g.color,b-a,4,(t,v)=>edge(mix(a,b,t),k,.082,v))
  grid(g.color,b-a,6,(t,v)=>{
   const i=mix(a,b,t),p=point(i,0,.082),q=point(i,1,.082)
   return p.map((x,j)=>mix(x,q[j],v))
  })
 }
 for(const side of S)for(const [a,b] of [[i0,i1],[i2,i3]]){
  const inset=t=>.082*Math.max(0,1-Math.min(t,1-t)*6)**2
  const outline=(t,k)=>point(side*mix(a,b,t),k,inset(t))
  for(const k of [0,1]){
   grid(g.color,b-a,4,(t,v)=>edge(side*mix(a,b,t),k,inset(t),v))
   // Replace each open side along the boundary with a turned-in lip.
   const lip=(t,v)=>{const p=outline(t,k);p[2]+=.026*v;return p}
   grid(g.color,b-a,1,lip)
   grid(g.color,6,1,(t,v)=>{
    const p=outline(k,0),q=outline(k,1)
    return p.map((x,j)=>mix(x,q[j],t)+(j===2?.026*v:0))
   })
  }
 }
}

export function carrierLayout(bk,left){
 if(bk)return [
  left?[.543,8.054,'inboard · EU appearance']:[.543,8.054,'reverse','603',['B','G/O']],
  [.768,7.93,'turn',left?'504':'505',[null,'B',left?'L':'L/R']],
  [.868,8.275,'stop / tail',left?'303':'304',[null,'B',left?'R/O':'R/G',left?'O/W':'O']]
 ]
 return [
  [.543,7.956,'inboard tail',left?'308':'309',[null,'LG/B','B']],
  [.634,7.758,'reverse',left?'601':'602',['B','R/Y']],
  [.793,7.766,'turn',left?'501':'502',['B',left?'G/O':'G/W']],
  [.893,7.96,'stop / tail',left?'301':'302',['G/Y','LG/B','B']]
 ]
}

// Blend the oval neck on a curved panel into a circular hand-turn socket.
// Never extrude globally through the face of an outboard reflector.
function holder(at,bk,[x,y,role,number,row]){
 const [cx,cy,z]=at(x,y,.036),depth=x>.85?.43:.315
 const p=(a,b,d)=>[cx+a,cy+b,z+d]
 const ring=(u,d,r)=>p(cos(u*tau)*r,sin(u*tau)*r,d)
 const rim=(a,d)=>at(x+.026*cos(a),y+.194*sin(a),d)
 grid(root,48,4,(u,t)=>{
  const a=rim(tau*u,!bk&&x>.85?.038:.042),b=ring(u,depth,.185)
  return a.map((v,k)=>mix(v,b[k],t))
 })
 cyl(cast,p(0,0,depth),.204,.062,'z',32)
 tor(rubber,p(0,0,depth+.036),.166,.022,'z',32)
 cyl(socket,p(0,0,depth+.099),.151,.164,'z',24)
 for(let i=0;i<3;i++){
  const a=tau*i/3
  box(cast,p(.157*cos(a),.157*sin(a),depth+.105),[.063,.083,.068],.008,[0,0,a])
 }
 // Socket, shroud and locking tang remain different materials at export.
 const w=row?row.length*.062+.047:.226
 box(bk&&number?(role==='stop / tail'?amber:grey):ivory,p(0,0,depth+.234),[w,.147,.179],.012)
 box(spring,p(0,.087,depth+.203),[.091,.035,.159],.004)
 box(spring,p(0,.106,depth+.258),[.106,.024,.034],.004)
 box(well,p(0,0,depth+.322),[w-.025,.114,.017],.005)
 // The two US harness drawings give different occupancy patterns. Leave
 // the European-style red insert unassigned until its EWD is available.
 if(!row)return
 row.forEach((code,i)=>{
  const offset=(i-(row.length-1)/2)*.062
  box(cast,p(offset,0,depth+.329),[.058,.071,.011])
  if(!code)return
  const [base,tracer]=code.split('/')
  cyl(jacket[base],p(offset,0,depth+.338),.024,.016,'z',16)
  if(tracer)box(jacket[tracer],p(offset,.017,depth+.347),[.027,.006,.004])
  tor(gold,p(offset,0,depth+.347),.012,.004,'z',16,6)
 })
}

// The toe bears on the lid flange behind the lamp. Keep it off the
// service hole. See A-A, BK 1088232932 and GG 770796051.
function retainer(at,x,y,inner,sgn){
 const pos=(dx,dy,d)=>at(x+dx,y+dy,d)
 const [X,Y,Z]=pos(0,0,0),p=(a,b,c)=>[X+a,Y+b,Z+c]
 grid(stud,16,1,(u,t)=>{
  const a=tau*u
  return pos(.004*cos(a),.031*sin(a),mix(.05,-.333,t))
 })
 // Visible thread crests above the nut.
 for(let i=0;i<5;i++){
  const d=-.263-.011*i
  rod(washer,pos(0,0,d),pos(0,0,d-.006),.035,14)
 }
 const tip=pos(0,0,-.282),tail=pos(0,0,-.175)
 rod(stud,p(0,0,.019),tip,.031,12)
 if(inner){
  // Form a short bridge and folded lip against the actual lid face.
  const toe=(a,b,h)=>pos(.013*sgn*a,.067*b,h)
  for(const t of [0,1])grid(foot,5,3,(u,v)=>toe(u+.85,v*2-1,.006-.058*t))
  for(const k of [-1,1])grid(foot,5,1,(u,v)=>toe(u+.85,k,.006-.058*v))
  for(const k of [.85,1.85])grid(foot,3,1,(u,v)=>toe(k,u*2-1,.006-.058*v))
  const fold=(t,v,u)=>toe(.93+.28*u,v*2-1,mix(-.046,-.176,t))
  for(const u of [0,1])grid(tab,5,3,(t,v)=>fold(t,v,u))
  for(const v of [0,1])grid(tab,5,1,(t,u)=>fold(t,v,u))
  for(const h of [-.158,-.182])grid(tab,7,2,(u,v)=>toe(mix(-.77,1.27,u),v*2-1,h))
  for(const v of [-1,1])grid(tab,7,1,(u,t)=>toe(mix(-.77,1.27,u),v,mix(-.158,-.182,t)))
 }else{
  rod(washer,pos(0,0,-.043),tail,.078,18,.067)
 }
 rod(washer,pos(0,0,-.173),pos(0,0,-.199),.084,22)
 rod(nut,pos(0,0,-.194),pos(0,0,-.257),.069,6)
}
export function rearCarriers(at,bk,s){
 const rows=carrierLayout(bk,s>0)
 for(const row of rows)holder(at,bk,row)
 for(const [x,y] of (bk?[[.598,8.756],[.583,7.442]]:[[.61,8.471],[.592,7.326]]))retainer(at,x,y,true,1)
 for(const [x,y] of (bk?[[.724,8.761],[.89,7.481]]:[[.778,8.511],[.887,7.343]]))retainer(at,x,y,false,1)
}
