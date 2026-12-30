import {wingMark,relief} from './relief.js'
import {headlampPlug} from './headlamp.js'
import {T,S,pi,tau,sin,cos,abs,sq,mix,clamp,smooth,V,sample,curve,mat,paint,black,seal,tire,plastic,seam,piano,alloy,chrome,steel,rubber,glass,smoke,red,amber,ivory,yellow,blue,part,shell,box,ball,cyl,rod,tor,line,grid,belt,badge} from './kit.js'
const lerp=(a,b,k)=>a.map((q,i)=>mix(q,b[i],k)),up=(p,x=0,y=0,z=0)=>[p[0]+x,p[1]+y,p[2]+z]
const rise=(a,b,t)=>smooth((t-a)/(b-a)),bell=(x,w)=>Math.exp(-sq(x/w)),sm=(x,b=.06)=>(Math.hypot(x,b)+x)/2
const lo=1.52, rear=-31.35, fore=3.76, A=-5.16, D=rear
// BL 5HB. Front and rear axle centres are the longitudinal datums. One unit = 100 mm.
// Control stations follow the profile of the MPS, not the non-turbo 4 door.
const width=curve([rear,8.39],[-29.8,8.65],[-26.4,8.765],[-23,8.56],[-17,8.45],[-9,8.439],[-5,8.55],[-1.2,8.76],[.45,8.775],[fore,8.5])
const sill=curve([rear,10.16],[-29,10.48],[-25.2,10.625],[-20,10.31],[-14,9.865],[-9,9.49],[A,9.17],[-3.59,8.993],[0,8.817],[fore,8.37])
const shoulder=curve([rear,7.492],[-28,7.884],[-25,7.984],[-19,7.996],[-12.4,7.945],[A,7.882],[-3.5,8.024],[0,8.193],[fore,8.091])
// Pull the swept lamp corner back over the wheel without shifting the
// axle, liner, HID mounts or the lower bumper seam. Use one deformation
// for the wing crown, the side panel and the headlamp boundary.
const lampSweep=y=>2.422*rise(6.592,8.37,y)
const sweepZ=(z,y)=>z-lampSweep(y)*rise(-2.86,fore,z)
const edge=(s,z)=>[s*shoulder(z),sill(z),sweepZ(z,sill(z))]
const archR=3.467,radius=z=>Math.min(abs(z),abs(z+26.4))
const crease=curve([rear,9.66],[-26.5,9.897],[-22,9.3],[-16,8.763],[-10,8.23],[-4.5,7.67],[-1.5,7.55],[1.2,7.75],[fore,7.39])
const sweep=z=>2.989+.039*(-z-5)+1.642*rise(-11,-23,z)
function sideX(z,y){
 const w=width(z),height=sill(z),seamY=crease(z),d=Math.hypot(radius(z),Math.max(0,y-3.18))-archR
 const roll=rise(1.46,4.65,y),s=rise(1.84,3.82,y),door=rise(-23,-19,z)*rise(-3,-5,z),tail=rise(-28.3,rear,z)
 const above=sm(y-seamY,.052)/sm(height-seamY,.052)
 let x=w-.344*(1-roll)-.032*bell(y-2.71,.32)+.078*bell(y-6.8,1.86)
 x+=door*(.126*bell(y-sweep(z)-.26,.798)-(.172-.138*bell(z+15.07,1.695))*bell(y-sweep(z)+.297,.619))*(1-.88*rise(-17.5,-22.77,z))
 // Carry the crease from the rocker onto the face of the rear door.
 // Taper it away from the two ends where the openings turn into the arches.
 const emboss=rise(-5.47,-9.26,z)*rise(-22.42,-19.89,z)
 x+=emboss*(.052*bell(y-sweep(z)-.079,.286)-.029*bell(y-sweep(z)+.269,.377))
 x+=.072*bell(y-seamY+.035,.318)-.043*bell(y-seamY-.39,.46)
 // Shallow pressed handle recesses in the painted panel.
 for(const center of [-13.563,-22.9]){
  if(abs(z-center)>.91)continue
  const a=z-center,b=y-crease(center)+.048*a
  x-=.104*rise(1.15,.28,Math.hypot(a/.763,b/.435))
 }
 const f=rise(1.3,.012,d)
 x=mix(x,w+.069-.064*rise(.025,.126,d)-.064*rise(.07,1.5,d),f)
 x=mix(x,shoulder(z),Math.min(1,above)*(.63+.37*Math.min(1,above)))
 const corner=mix(6.48,6.89,tail)
 const k=clamp((y-corner)/(height-corner))
 const taper=.289*(1-rise(1.625,4.331,y))-.071*bell(y-4.613,.547)
 const side0=mix(x,w+(shoulder(z)-w)*k*k*(1.08-.08*k)-taper,tail)
 if(z<A)return side0
 // One continuous crown and wheel-arch return on both sides of the panel gap.
 const dy=Math.max(0,y-3.18),r=Math.hypot(z,dy)-archR
 const lineY=6.54+.266*bell(z+.59,2.65)-.039*z
 const t=clamp((y-lineY)/(height-lineY))
 const lip=.094*bell(r-.118,.218)-.011*bell(r-.459,.317)+.082*bell(r-1.184,1.108)
 const front=w-.191*(1-roll)+.034*bell(y-5.47,1.67)+lip*rise(fore,2.48,z)
 const casting=mix(front,shoulder(z),t*t*(1.53-.53*t))
 return mix(side0,casting,rise(A,-2.22,z))
}
// Both the rear light wrap and the C-pillar follow the same swept seam.
const rearCut=(z,y)=>z-.953*rise(-28.72,D,z)*rise(8.17,10.16,y)
const side=(s,z,y,off=0)=>[s*(sideX(z,y)+off),y,sweepZ(rearCut(z,y),y)]
const outline=(m,f,a,b,r=.024,n=46)=>line(m,sample(n,u=>f(mix(a,b,u))),r,n+4,false,6)
const groove=(s,pts,r=.023)=>{let points=new T.CatmullRomCurve3(pts.map(([z,y])=>V([z,y,0]))).getPoints(58);line(seam,points.map(p=>side(s,p.x,p.y,.008)),r,79)}
// 09-11, am3uuw00007964. Cut the painted panels apart along the actual
// door silhouettes. Each pair of lips shares a recessed shadow channel.
const shut=[
 curve([0,-20.48],[.13,-20.83],[.21,-21.51],[.37,-22.32],[.61,-23.57],[.81,-24.44],[.917,-24.83],[1,-24.52]),
 curve([0,-15.03],[.35,-15.09],[.61,-15.14],[.79,-15.26],[1,-15.55]),
 curve([0,-5.21],[.13,-5.12],[.26,-4.69],[.56,-4.49],[.8,-4.62],[1,-4.93])
]
const doorHalf=.0175 // 3.5 mm nominal joint
const doorPoint=(s,z,t,recess=0)=>side(s,z,mix(lo,sill(z),t),-recess)
// Extra horizontal sections follow the arch exactly. Sample the same
// trailing door curve as the opposite return at these wheel heights.
const quarterEdge=t=>shut[0](t)-doorHalf
const quarterY=t=>mix(lo,sill(quarterEdge(t)),t)
const quarterRows=sample(96,t=>t).concat(sample(68,u=>{
 const y=3.18+archR*sin(pi*u/2)
 let t=.5
 for(let n=0;n<9;n++)t=(y-lo)/(sill(quarterEdge(t))-lo)
 return t
})).sort((a,b)=>a-b)
const cutZ=2.244,cutY=3.18+Math.sqrt(archR**2-cutZ**2)
const wingGap=z=>cutY+.212*(z-cutZ)+.021*(z-cutZ)**2
for(let s of S){
 const suffix=s>0?'L':'R',label=s>0?'left':'right'
 let bounds=[rear,-26.4-archR,-26.4,-26.4+archR,-22.12,-15.48,-4.62,-archR,0,cutZ,archR,fore]
 for(let k=0;k<bounds.length-1;k++){
  let a=bounds[k],b=bounds[k+1],isArched=radius((a+b)/2)<archR
  let id=k<4?'quarter':k===4?'rearDoor':k===5?'frontDoor':'fender'
  shell(id+suffix,({quarter:'Rear quarter, ',rearDoor:'Rear door, ',frontDoor:'Front door, ',fender:'Front arch, '})[id]+label)
  const Z=u=>mix(a,b,isArched?(radius(a)>radius(b)?1-cos(u*pi/2):sin(u*pi/2)):u)
  const Y=z=>isArched?3.18+Math.sqrt(Math.max(0,sq(archR)-sq(radius(z)))):lo
  if(k===2){
   // The forward half of the arch and the quarter up to the door form a
   // single patch. Horizontal sections avoid folding near the wheel lip.
   const n=quarterRows.length-1
   grid(paint,40,n,(u,v)=>{
    const t=quarterRows[Math.round(v*n)],right=quarterEdge(t),h=quarterY(t)
    const left=a+Math.sqrt(Math.max(0,archR**2-Math.max(0,h-3.18)**2))
    const z=mix(left,right,u)
    return side(s,z,h+rise(7,sill(right),h)*(sill(z)-sill(right)))
   })
   grid(seal,96,2,(t,r)=>doorPoint(s,quarterEdge(t),t,r*.06))
   grid(seam,96,3,(t,r)=>doorPoint(s,quarterEdge(t)+2*r*doorHalf,t,.06))
  }else if(k===3){
   continue // included in the quarter above
  }else if(k>=4 && k<=6){
   const near=t=>shut[k-4](t)+doorHalf
   const far=t=>k===6?b:shut[k-3](t)-doorHalf
   grid(paint,[58,72,16][k-4],96,(u,t)=>doorPoint(s,mix(near(t),far(t),u),t))
   for(const f of k===6?[near]:[near,far])grid(seal,96,2,(t,r)=>doorPoint(s,f(t),t,r*.06))
   if(k<6)grid(seam,96,3,(t,r)=>doorPoint(s,far(t)+2*r*doorHalf,t,.06))
  }else if(a>=cutZ){
    const zAt=u=>a===cutZ?mix(a,b,1-(1-u)**2):mix(a,b,u)
    for(const top of [true,false]){
     shell(top?'fender'+suffix:'bumperF',top?undefined:'Front bumper MPS')
     grid(paint,38,36,(u,v)=>{
      const z=zAt(u),m=wingGap(z)
      return side(s,z,top?mix(m,sill(z),v):mix(Y(z),m,v))
     })
    }
  }else{
   const pos=u=>isArched && a===0 ? cutZ*u:Z(u)
   grid(paint,isArched?68:Math.max(12,Math.ceil((b-a)*6)),69,(u,v)=>{
    const z=pos(u);return side(s,z,mix(Y(z),sill(z),v))
   })
  }
 }
 for(let z0 of [0,-26.4]){
  shell((z0?'quarter':'fender')+suffix)
  const path=(u,t=0)=>{let a=(u-.107)/.786*pi,z=z0+(archR+t)*cos(pi*clamp(a/pi)),y=a<0?mix(lo,3.18,u/.107):a>pi?mix(3.18,lo,(u-.893)/.107):3.18+(archR+t)*sin(a);return side(s,z,y,.005)}
  belt(paint,u=>path(u),u=>up(path(u),-s*.26),100,2)
  outline(paint,t=>path(t,.015),0,1,.027,152)
  if(!z0){
   outline(seal,u=>up(path(u),-s*.096),0,1,.029,114)
   belt(paint,u=>path(u,.009),u=>path(u,.11),130,5)
  }
  shell((z0?'rearLiner':'frontLiner')+suffix,'Wheel arch liner '+(z0?'rear':'front')+' · '+suffix)
  belt(seam,u=>up(path(u),-s*.2),u=>up(path(u),-s*2.84),92,3)
  if(z0){
   // The rear pipe union and retaining clip pass through the liner.
   // Clearance is estimated from the 280 mm rear brake illustration.
   const top=z=>3.2+Math.sqrt(Math.max(0,3.56**2-(z-z0)**2))
   for(const [a,b,lo,hi] of [[-3.56,-2.31,1.62],[-2.31,-1.92,1.62,3.01],
     [-2.31,-1.92,3.446],[-1.92,3.56,1.62]]){
    grid(black,32,3,(u,v)=>{
     const z=z0+mix(a,b,u)
     return [s*5.93,mix(lo,hi||top(z),v),z]
    })
   }
  }
  else{
   // Inboard liner. Estimated openings for the front shaft, tie rod
   // and brake union. Leave the painted arch and outer return unchanged.
   const top=z=>3.2+Math.sqrt(Math.max(0,3.56**2-z*z))
   for(const [start,end,base,limit] of [[-3.56,-2.77,1.62],[-2.77,-2.405,1.62,4.214],
     [-2.77,-2.405,4.822],[-2.405,-1.916,1.62],[-1.916,.916,3.918],[.916,3.56,1.62]])
    grid(black,28,2,(u,v)=>{
     const z=mix(start,end,u)
     return [s*5.93,mix(base,limit||top(z),v),z]
    })
  }
 }
 shell('skirt'+suffix,'Side skirt · '+suffix)
 const skirt=(z,v)=>{
  const k=rise(-20.13,-22.46,z),h=2.332+.586*k,x=sideX(z,h)
  const roll=.091*sin(pi*v)+.059*bell(v-.21,.14)
  return [s*(mix(8.558+.128*k,x+.012,v**2.36)+roll),mix(1.46,h,v),z]
 }
 grid(paint,72,14,(u,v)=>skirt(mix(-22.918,-3.488,u),v))
 belt(paint,u=>skirt(mix(-22.918,-3.488,u),0),u=>[s*7.44,1.54,mix(-22.918,-3.488,u)],43)
 for(let z of [-22.918,-3.488])belt(paint,u=>skirt(z,u),u=>up(skirt(z,u),-s*.60),10)
 outline(seal,z=>skirt(z,1),-22.82,-3.6,.02)
 outline(piano,z=>skirt(z,.025),-22.911,-3.49,.043)
 for(let [front,z] of [[true,-13.563],[false,-22.9]]){
  shell((front?'frontDoor':'rearDoor')+suffix)
  const y=crease(z)+.008,x=sideX(z,y)+.104
  const handle=(u,t)=>{
   const a=1.928*(u-.5),r=.093+.04*sin(pi*u)
   return [s*(x+.047+.124*sin(pi*u)+.818*r*cos(tau*t)),y+.029-.08*a+r*sin(tau*t),z+a]
  }
  grid(paint,30,22,handle)
  for(const a of S){
   const p=[s*(x+.045),y+.028-a*.068,z+a*.85]
   ball(seal,up(p,-s*.051),[.102,.144,.274])
   ball(paint,p,[.143,.143,.264])
  }
  if(s>0&&front)cyl(chrome,[x+.181,y+.094,z-.839],.055,.042,'x',16)
  // The hinge mates to a folded inner reinforcement, not to the
  // exposed outer sheet. Return each mounting ledge into the panel.
  for(const high of [false,true]){
   const h=high?7.65:3.65
   const axis=front?(high?-5.132:-5.075):(high?-15.328:-15.161)
   const seat=front?(high?8.318:8.29):(high?8.294:8.152)
   const patch=(u,v,d=0)=>{
    const a=axis-.145-.444*u,b=h+.67*(v-.5)
    return [s*mix(seat,sideX(a,b),d),b,a]
   }
   grid(seal,6,5,patch)
   for(const k of [0,1]){
    grid(seal,12,2,(v,d)=>patch(k,v,d))
    grid(seal,12,2,(u,d)=>patch(u,k,d))
   }
  }
 }
 shell('frontDoor'+suffix)
 groove(s,[[-5.12,2.51],[-9,2.47],[-15.032,2.47]],.016)
 shell('rearDoor'+suffix)
 groove(s,[[-20.832,2.68],[-19.68,2.505],[-15.032,2.47]],.016)
 if(s>0){shell('fuelLid','Fuel door');outline(seam,t=>side(s,-26.55+.835*cos(t*tau),8.375+.835*sin(t*tau),.018),0,1,.022,55)}
}
// A single wrapped bumper surface. The light housings replace the area between the two
// lens splines. The hood starts on the upper edge and follows the cowl into the A pillars.
const U=11.48, ll=4.745, hl=5.423, tip=10.31
const edgeX=curve([0,0],[3,3],[4.6,4.6],[5.6,5.585],[6.84,6.701],[7.9,7.535],[8.73,8.03],[9.7,8.342],[10.7,8.473],[U,8.5])
const edgeZ=curve([0,9.688],[1.5,9.632],[3.6,9.35],[4.9,9.063],[6.7,8.402],[7.96,7.716],[8.91,6.927],[10.1,5.513],[11,4.419],[U,fore])
const setback=curve([1.5,-.505],[1.778,-.129],[2.095,-.063],[2.443,-.199],[3.127,-.051],[4.148,0],[5.347,-.07],[5.69,-.134],[6.16,-.378],[6.85,-.773],[7.5,-1.378],[8.38,-2.82])
const lampBottom=curve([ll,6.031],[5.33,6.104],[6.38,6.205],[7.47,6.335],[8.18,6.512],[8.86,6.793],[9.44,7.218],[9.92,7.774],[tip,8.217],[U,sill(fore)])
const highEdge=curve([ll,6.031],[5.054,6.78],[hl,7.435],[6.32,7.686],[7.54,7.758],[8.72,7.893],[9.62,8.056],[tip,8.217],[10.94,8.336],[U,sill(fore)])
const lowEdge=a=>a<tip?lampBottom(a):highEdge(a)
const hoodY=u=>7.572-.137*sq(u/hl)
// A single rail controls the full upper lens. Starting a second sweep
// halfway across the cover put a kink in the wing above the projector.
const lipLine=curve([0,8.02],[4.58,7.735],[hl,7.54],[6.55,6.938],[7.9,5.635],[8.98,4.105],[10.31,1.955],[U,fore-lampSweep(sill(fore))])
const F=(a,y,off=0)=>{
 let s=Math.sign(a)||1,u=abs(a),t=rise(6.48,U,u),corner=rise(7.47,U,u),high=rise(5.94,8.56,y)
 const slope=rise(5.88,8.34,y)*rise(5.06,9.4,u)
 let x=edgeX(u)*mix(1,sideX(fore,y)/8.5,corner)-.064*slope*(1-corner)
 let z=edgeZ(u)+(1-corner)*setback(y)*(1-.48*rise(5.24,9.96,u)*high)
 z-=.331*rise(4.175,5.53,u)*rise(7.712,5.44,u)*rise(5.464,6.121,y)*rise(7.438,6.281,y)
 z-=lampSweep(y)*rise(7.224,U,u)
 const guide=lipLine(u)+(lampSweep(sill(fore))-lampSweep(y))*rise(8.55,U,u)
 z=mix(z,guide,rise(6.268,8.203,y)*rise(5.801,7.572,u))
 let lip=rise(4.76,8.91,u)*(1-corner)*(.224*bell(y-2.342+.05*(u-5),.312)+.206*bell(y-3.694-(u-6)*.486,.401))
 const cup=.324*rise(1.42,.64,Math.hypot((u-7.506)*.924,(y-3.128)*1.096))
 return [s*(x+(off+lip)*t-.526*cup),y,z+(off+lip)*(1-t*.965)-.848*cup]
}
const noseEdge=u=>u<=ll?lowEdge(ll):lowEdge(u)
shell('bumperF','Front bumper MPS')
// Two folded inner pads behind the leading edge for fastener B.
for(const s of S)grid(seal,10,4,(u,v)=>F(s*(3.266+.308*u),7.303,-.105*v))
const lensMeet=8.93
const parting=a=>{
 const u=(a-lensMeet)/(U-lensMeet)
 return mix(lowEdge(lensMeet),wingGap(fore),u)-.064*sin(pi*u)
}
grid(paint,208,62,(u,v)=>{let a=(u*2-1)*lensMeet;return F(a,mix(lo,noseEdge(abs(a)),v))})
for(let s of S){
 shell('bumperF')
 grid(paint,47,48,(u,v)=>{const a=mix(lensMeet,U,u);return F(s*a,mix(lo,parting(a),v))})
 shell(s>0?'fenderL':'fenderR')
 grid(paint,47,32,(u,v)=>{const a=mix(lensMeet,U,u);return F(s*a,mix(parting(a),lowEdge(a),v))})
}
shell('bumperF')
// 09-10, am3zzw00011661. Return the edge below the leading fold.
const bumperY=a=>hoodY(a)-.044*rise(hl,ll,abs(a))
grid(paint,80,15,(u,v)=>{let a=(u*2-1)*ll;return F(a,mix(noseEdge(ll),bumperY(a),v))})
grid(seal,94,3,(u,v)=>{const a=(u*2-1)*hl;return up(F(a,bumperY(a)),0,0,-v*.12)})
for(let s of S){
 grid(paint,22,18,(u,v)=>{let a=mix(ll,hl,u);return F(s*a,mix(highEdge(a),bumperY(a),v))})
 const lips=(x,v)=>{
  const a=mix(4.736,U,x),y=1.524+.223*v+.112*rise(.22,.66,x),k=rise(0,.17,x)*rise(1,.827,x)
  return F(s*a,y,k*(.124*sin(pi*v)+.021))
 }
 grid(paint,83,12,lips)
 const cut=[...sample(52,t=>{const a=mix(lensMeet,U,t);return F(s*a,parting(a),.006)}),...sample(29,t=>{const z=mix(fore,cutZ,t);return side(s,z,wingGap(z),.007)}).slice(1)]
 line(seam,cut,.019,116,false,9)
 for(let n of S)line(paint,cut.map(pt=>up(pt,-.004*s,n*.022)),.007,97,false,7)
}
belt(paint,u=>F((2*u-1)*U,lo),u=>up(F((2*u-1)*U,lo),-(2*u-1)*.181,-.045,-.53),90)
const hoodSide=curve([0,hl],[.23,6.066],[.64,6.927],[.84,7.144],[1,7.18])
const hoodBlank=(u,t)=>{
 let a=abs(u),p=F(u*hl,hoodY(u*hl)),x=u*mix(abs(F(hl,hoodY(hl))[0]),7.18,t)+u*(hoodSide(t)-mix(hl,7.18,t))
 let z=mix(p[2],-3.402-1.758*sq(u),t)
 let y=mix(p[1],9.872-.702*a*a,1-(1-t)**1.863)
 y+=(.172*bell(a-.799,.14)-.052*bell(a-.608,.121))*sin(pi*t)
 y+=.182*(1-rise(.385,.697,a))*sin(pi*t)
 return [x,y,z]
}
for(let s of S){
 const suf=s>0?'L':'R'
 shell('fender'+suf)
 // transition across the lamp, over the wheel and into the base of the windshield
 const outer=t=>t<.5?F(s*mix(hl,U,t*2),highEdge(mix(hl,U,t*2))):edge(s,mix(fore,A,2*t-1))
 const top=(u,t)=>{
   const a=hoodBlank(s,t),b=outer(t),p=lerp(a,b,u),k=sin(pi*u)
   p[1]+=k*((.034+.112*sin(pi*t))*(1-t**2.9))*rise(.035,.382,t)
   p[0]+=s*.051*u**3*(1-u**8)*rise(.226,.428,t)*rise(1,.774,t)
   p[2]+=.051*k*sin(t*pi)
   return p
 }
 grid(paint,54,180,(u,t)=>top(u,t))
 grid(seal,125,2,(t,v)=>up(hoodBlank(s,t),0,-v*.09))
 grid(seam,125,2,(t,v)=>up(hoodBlank(s,t),-s*.039*v,-.09))
 
}
const hoodAt=(u,t)=>up(hoodBlank(u,t),-.037*u**7,0,-.046*rise(.21,0,t))
shell('hood','Hood MPS')
grid(paint,100,69,(u,v)=>hoodAt(u*2-1,v))
grid(black,26,21,(u,v)=>up(hoodAt(u*1.89-.945,.04+.92*v),0,-.114))
for(let s of S){
 belt(paint,t=>hoodAt(s,t),t=>up(hoodAt(s,t),0,-.11),55)
 outline(plastic,t=>up(hoodAt(s*.88,t),0,-.134),0,1,.088,32)
}
belt(paint,u=>hoodAt(u*2-1,0),u=>up(hoodAt(u*2-1,0),0,-.105),60)
grid(seam,100,2,(u,v)=>up(hoodAt(2*u-1,0),0,-.11*v,-.05))
// Underside moulding, central charge-cooler duct and catch.
const innerLid=(x,t,h=.22)=>up(hoodAt(x,t),0,-h)
const insulator=mat(0x333437,.02,.86)
for(let s of S){
 grid(insulator,17,35,(u,t)=>innerLid(s*(.411+u*(.401-.075*cos(t*tau))),.14+.714*t,.176+.111*sin(pi*u)*sin(pi*t)))
 for(let t of [.212,.464,.686,.826])cyl(black,innerLid(s*.739,t,.251),.086,.068)
 line(seal,sample(28,t=>innerLid(s*(.432-.062*t),.21+.598*t,.367)),.084,37)
 belt(plastic,u=>innerLid(s*(.432-.062*u),.21+.598*u,.128),u=>innerLid(s*(.432-.062*u),.21+.598*u,.375),34)
 line(steel,[innerLid(s*.818,.949,.115),innerLid(s*.812,.887,.274),innerLid(s*.731,.736,.271)],.066,13)
}
for(let t of [.21,.808]){
 const at=t>.5?.37:.432
 line(seal,sample(24,u=>innerLid((u*2-1)*at,t,.377)),.079,29)
 belt(plastic,u=>innerLid((u*2-1)*at,t,.139),u=>innerLid((u*2-1)*at,t,.379))
}
grid(rubber,30,22,(u,v)=>innerLid((u*2-1)*.375,.256+.512*v,.148))
line(steel,[innerLid(-.033,.092,.119),innerLid(-.032,.092,.398),innerLid(.032,.092,.398),innerLid(.033,.092,.123)],.041,15)
shell('scoop','Hood scoop')
const scoop=(a,b)=>{
 let t=.21+.649*b+.052*a*a,x=a*(3.912+.213*b),p=hoodAt(x/abs(hoodAt(1,t)[0]),t)
 const lip=(.449-.052*sq(a))*(1-rise(.568,.985,abs(a)))*(1-smooth(b))
 return up(p,0,lip+.005+.039*bell(b-.052,.221)*(1-rise(.651,1,abs(a))))
}
grid(paint,92,36,(u,v)=>scoop(2*u-1,v))
// The entire mouth returns to the same bonnet curve. Separate the
// painted cheeks from the opening along the rolled inlet lip.
const mouth=(a,v)=>{
 const p=scoop(a,0),t=.21+.052*a*a+.019*v
 const q=hoodAt(a*3.912/abs(hoodAt(1,t)[0]),t)
 return up(lerp(p,q,v),0,.004,-.067*sin(pi*v))
}
const throat=(u,v)=>mouth(u*(.626-.108*smooth(v)),v)
grid(seam,70,16,(u,v)=>throat(2*u-1,v))
for(const s of S)grid(paint,32,14,(u,v)=>mouth(s*mix(.626-.108*smooth(v),1,u),v))
outline(paint,u=>scoop(u,0),-.964,.964,.027,78)
for(let j=1;j<=3;j++)outline(plastic,a=>up(throat(a,j/4),0,0,.012),-.982,.982,.013,48)
for(let j=-10;j<=10;j++)outline(seal,v=>up(throat(j/11,v),0,0,.009),.037,.954,.009,10)
// Piano-black smile, integrated air inlet, two curved rails and the lower splitter.
const bright=mat(0xc6c8ce,.81,.19),garnish=mat(0x4c5058,.595,.304),divider=mat(0x202125,.08,.417)
const smile=(t,v,o=0)=>{
 let w=abs(t),a=t*(3.568+3.41*(1-(1-v)**1.31))
 let y=mix(2.091+.341*sq(w),5.608+.25*w*w,v)+.175*w**8*(1-v)
 return F(a,y,.048+o)
}
shell('smile','Front grille')
grid(seam,117,36,(u,v)=>smile(2*u-1,v))
for(let s of S){
 outline(piano,v=>smile(s,v,.037),0,1,.074,45)
 for(let a of [.763,.903])grid(divider,5,23,(u,v)=>smile(s*(a+.045*u),.02+.88*v,.033))
}
for(let t of [0,1])outline(piano,u=>smile(u,t,.04),-1,1,.052,88)
for(let k=1;k<26;k++)outline(black,t=>smile(k/13-1,t,.019),.029,.857,.019,19)
for(let k=1;k<8;k++)outline(black,u=>smile(u,k/10,.019),-.979,.979,.019,38)
const crash=(t,v,d=0)=>smile(t*(.775+.216*v),mix(.456+.192*t**4,.969,v),.117+d+.104*sin(v*pi))
grid(garnish,82,21,(u,v)=>crash(2*u-1,v))
outline(piano,t=>crash(t,.006,.006),-1,1,.042,60)
grid(seam,59,10,(u,v)=>{let t=2*u-1;return crash(t*(.737+.031*v),.712+.258*v+.153*t**8*(1-v),.031)})
outline(piano,t=>crash(t*.733,.716+.158*t**8,.047),-1,1,.028,55)
for(let i=-5;i<=5;i++){
 let u=i*.117
 grid(black,3,9,(t,v)=>crash(u+.0073*t,.729+.225*v+.172*u**6,.051))
}
outline(divider,t=>crash(t*.714,.847+.028*t**8,.047),-1,1,.018,53)
for(let h of [0,1]){
 const ridge=(u,v)=>smile(u*(.975-.009*h),.102+.161*h+(.566+.092*h)*u**6+.044*v,.189+.066*sin(pi*v))
 grid(garnish,94,6,(u,v)=>ridge(2*u-1,v))
 outline(piano,t=>ridge(t,.011),-1,1,.034,91)
}
shell('displayPlate','Display plate MPS','No registration data. Can be hidden separately.')
box(black,[0,4.329,9.948],[5.238,1.183,.154],.075)
box(steel,[0,4.331,10.023],[5.074,1.089,.034],.017)
box(plateRear(),[0,4.331,10.045],[5.153,1.128,.058],.016)
box(blue,[-2.393,4.331,10.078],[.341,1.112,.029],.014)
relief(black,'3 MPS',[.142,4.335,10.108],.712,3.314,'z',.022,.061)
for(let s of S)cyl(steel,[s*2.044,4.358,10.093],.053,.034,'z',13)
shell('smile')
grid(piano,94,10,(t,v)=>{
 let u=2*t-1,y=mix(1.426+.05*u*u,1.556+.294*(1-rise(.44,.711,abs(u))),v)
 return F(8.25*u,y,.074)
})
outline(seal,t=>F(t,1.494,.092),-8.45,8.45,.062,80)
shell('frontBadge','Badge Mazda')
const noseZ=F(0,6.531)[2]
ball(piano,[0,6.531,noseZ+.072],[.727,.658,.107],[-.58,0,0],42)
wingMark(chrome,[0,6.531,noseZ+.163],1.394,'z',.659)
const lens=mat(0x8da2b6,.19,.119,{transparent:true,opacity:.178,depthWrite:false}),projector=mat(0x24344a,.404,.132),beam=mat(0xe4e5e6,.634,.178),glint=mat(0xb9c8da,.55,.108)
const reflector=mat(0xcdced0,.935,.155),polished=mat(0x90969b,.896,.206),ringDark=mat(0x27292e,.543,.182), optic=mat(0x495974,.22,.062,{transparent:true,opacity:.352,depthWrite:false})
const coverSeat=mat(0x15171a,.16,.52,{name:'Headlamp flange'})
const lampSocket=mat(0x28292f,.16,.52,{name:'Headlamp rear socket'})
const lampCup=mat(0x27292e,.543,.182,{name:'Headlamp rear case'})
lens.name='Outer lamp cover'
for(const s of S){
 let suffix=s===1?'L':'R'
 shell('fog'+suffix,'Fog light · '+suffix)
 const P=(u,v,o=.085)=>{
   const roll=(2*v-1)**8
   let a=mix(6.061+1.345*v+.155*roll,8.928+.726*v+.217*sin(v*pi)-.169*roll,u)
   let y=mix(2.445+.14*u+.239*u**6,3.76+.983*u-.155*(1-u)**3,v)
   return F(s*a,y,o+.02*sin(v*pi))
 }
 grid(piano,43,27,(u,v)=>P(u,v))
 grid(divider,28,16,(u,v)=>P(.052+.91*u,.081+.825*v,.122))
 for(let k of [0,1]){outline(piano,t=>P(t,k,.096),0,1,.057,36);outline(piano,t=>P(k,t,.096),0,1,.055,27)}
 const fog=P(.369,.354,.062),yaw=s*.578
 const place=(r,a,d=0)=>up(fog,s*(cos(yaw)*r*cos(a)+sin(abs(yaw))*d),r*sin(a),d*cos(yaw)-sin(abs(yaw))*r*cos(a))
 grid(black,64,9,(u,v)=>place(.517+.181*v,tau*u,.207-.156*v))
 ball(black,place(0,0,-.011),[.657,.661,.235],[0,yaw,0])
 // Socket behind the reflector. Its rear face mates with the lighting
 // harness, clear of the bumper and reinforcement. Depth is estimated.
 rod(black,[s*6.995,3.058,7.18],place(0,0,-.094),.179,24)
 box(plastic,[s*6.995,3.058,7.227],[.368,.299,.226],.032)
 for(let [r,d,m,g] of [[.603,.155,divider,.066],[.494,.207,chrome,.059],[.392,.217,polished,.026]]){
  tor(m,place(0,0,d),r,g,[0,yaw,0])
 }
 grid(beam,58,10,(u,v)=>place(.411*v,tau*u,.219+.059*v*v))
 for(let i=0;i<26;i++)grid(i%3?reflector:polished,1,5,(u,v)=>place(.148+.221*v,tau*(i+u)/26,.244+.047*v*v))
 ball(bright,place(0,0,.293),[.103,.121,.069],[0,yaw,0])
 ball(lens,place(0,0,.251),[.417,.411,.131],[0,yaw,0])
 shell('light'+suffix,'Headlamp assembly · '+suffix,'Discharge lamp with a rear harness socket. The housing, internal optics and plug dimensions are approximate.')
 const L=(a,y,d=.06)=>F(s*a,y,d), lensAt=(a,v,d=.061)=>L(a,mix(lowEdge(a),highEdge(a),v),d)
 // A deep reflector tub sits behind a clear swept cover. The projector
 // faces the road, independent of the rake of the external lens.
 const arch=t=>t===0||t===1?0:sin(pi*t)
 const cup=(u,v)=>{
  // The inboard end of the tub folds under the hood lip and has less
  // depth above the upper radiator support than at the projector.
  const a=mix(ll,tip,u),depth=mix(.858,1.328,rise(6.062,6.85,a))*(arch(v)*arch(u))**.427
  const p=lensAt(a,v,.012-depth)
  p[1]-=.167*rise(7.035,7.405,p[1])*rise(5.86,5.48,a)*rise(0,.127,depth)
  const well=rise(6.039,6.257,abs(p[0]))*rise(6.384,6.532,p[1])*rise(7.734,7.55,p[1])
  p[2]=mix(p[2],Math.min(p[2],6.12),well*rise(.053,.357,depth))
  return p
 }
 grid(lampCup,99,32,cup)
 const plug=headlampPlug(s)
 box(lampSocket,up(plug,0,0,.166),[.311,.247,.082],.018)
 box(lampSocket,up(plug,0,0,.143),[.269,.205,.107],.014)
 for(let edge of [0,1]){
  // Match both mesh boundaries so that the glazing closes on the flange.
  grid(coverSeat,99,2,(u,v)=>lensAt(mix(ll,tip,u),edge,mix(.012,.063,v)))
  outline(seam,a=>lensAt(a,edge,-.009),ll,tip,.025,99)
  outline(polished,a=>lensAt(a,.053+edge*.90,-.015),ll+.156,tip-.48,.016,79)
  grid(edge?ringDark:polished,76,8,(u,v)=>{
    const a=mix(ll+.171,tip-.171,u),f=edge?1-v:v
    return lensAt(a,edge?.938+.041*v:.06+.044*v,.014-.28*sin(pi*u)*f)
  })
 }
 grid(piano,76,4,(u,v)=>lensAt(mix(ll+.057,tip-.141,u),.041+.056*v,.02))
 // The inner high-beam reflector has separate faceted surfaces.
 const hi=(a,r,d)=>L(5.852+.625*cos(a)*r+.204*sin(a)*r,6.807+.489*sin(a)*r,d-.048)
 for(let j=0;j<26;j++){
  grid([polished,ringDark,reflector,polished,glint][j%5],3,9,(u,v)=>hi((j+u)*tau/26,v,-.644+.672*v*v+.014*sin(pi*u)))
 }
 outline(ringDark,t=>hi(t*tau,1.063,.037),0,1,.046,51)
 outline(polished,t=>hi(t*tau,1,.065),0,1,.024,51)
 ball(steel,hi(0,0,-.267),[.159,.135,.116])
 line(chrome,[hi(0,0,-.262),hi(-pi/2,.791,-.306)],.033,8)
 const origin=[s*6.915,7.063,6.244]
 const O=(t,r,d)=>{
   const x=cos(t*tau)*r*.914,y=sin(t*tau)*r*.914
   return up(origin,s*(x*.995+d*.097),y+.017*d,d*.995-.097*x-.017*y)
 }
 const surround=(m,r,R,d,D,n=5)=>grid(m,65,n,(t,v)=>O(t,mix(r,R,v),mix(d,D,v)))
 const bead=(r,d,m,w)=>outline(m,t=>O(t,r,d),0,1,w,68)
 // Fluted chrome funnel, turned bezel and convex projection lens.
 // The barrel narrows behind the lens carrier, clear of the two apron
 // reinforcements and the top of the radiator side panel.
 surround(black,.259,.308,-.372,-.193)
 surround(black,.308,.694,-.193,-.022)
 grid(ringDark,66,6,(t,v)=>{
   const outer=L(7.092+.967*cos(t*tau)+.207*sin(t*tau),7.026+.647*sin(t*tau),-.113)
   // Fold the bezel behind the bright ring on the downturned outboard
   // corner. A straight loft to the face masks the ring in a 3/4 view.
   outer[2]=Math.min(outer[2],6.18+.18*rise(6.712,6.395,abs(outer[0])))
   outer[1]+=.142*rise(6.988,6.632,abs(outer[0]))*rise(6.813,6.491,outer[1])
   return lerp(O(t,.686,.01),outer,v)
 })
 for(let j=0;j<45;j++){
   grid(j%3===0?bright:reflector,1,4,(u,v)=>O((u+j)/45,.508+.165*v,.056-.038*v))
 }
 bead(.677,.03,chrome,.039)
 surround(polished,.507,.527,-.119,.041)
 surround(ringDark,.411,.507,-.081,.036)
 bead(.499,.054,bright,.024);bead(.406,-.052,chrome,.025)
 surround(projector,0,.412,-.128,-.062)
 ball(piano,O(0,0,-.15),[.282,.282,.143],[0,.097*s,0],38)
 grid(optic,58,16,(u,v)=>O(u,.397*v,.191-.22*v*v))
 grid(glint,23,2,(u,v)=>O(.095+.337*u,.289+.021*v,.089-.027*v))
 grid(beam,15,2,(u,v)=>O(.56+.131*u,.287+.021*v,.09-.018*v))
 // Split indicator compartment and outer prismatic reflector.
 grid(ringDark,29,12,(u,v)=>lensAt(mix(8.03+.36*(1-v),tip-.162,u),.128+.71*v,-.138))
 grid(polished,27,9,(u,v)=>lensAt(mix(8.974+.404*(1-v),tip-.172,u),.208+.582*v,-.034))
 grid(amber,19,7,(u,v)=>lensAt(mix(8.71+.199*(1-v),9.199,u),.313+.197*v,-.062))
 for(let j=0;j<17;j++){
   let a=8.174+.101*j
   grid(j<8?polished:j%5===0?bright:reflector,2,10,(u,v)=>lensAt(a+.036*u+.243*(1-v),.231+.523*v,.017+.02*sin(u*pi)))
 }
 grid(lens,99,32,(u,v)=>lensAt(mix(ll,tip,u),v,.063+.257*arch(u)**.56*arch(v)))

}
// Continuous roof, windscreen and hatch glass. The upper side rail is the common boundary.
const hatchTop=-28.96,frontTop=-12.75
// Separate tangents at the folded hatch lip. The spoiler seat follows
// the same section as the last roof bow, even at the outer corners.
const roofCrown=curve([hatchTop,13.406],[-26.16,13.812],[-23.32,14.169],[-20.04,14.452],[-17.06,14.591],[-15.37,14.537],[-13.73,14.284],[frontTop,14.003],[-10.3,12.967],[-7.2,11.514],[A,9.872])
const hatchCrown=curve([D,10.172],[-30.42,11.552],[-29.57,12.622],[hatchTop,13.406])
const crown=z=>z<hatchTop?hatchCrown(z):roofCrown(z)
const centerZ=curve([D,-33.78],[-30.42,-32.827],[-29.57,-31.617],[hatchTop,-30.175],[-26,-26.31],[-18,-17.73],[frontTop,-12.059],[-10,-9.187],[-6,-4.91],[A,-3.402])
const upperEdge=z=>crown(z)-(.373+.049*sin((z+30)*.196))*rise(A,A-4,z)*rise(D,hatchTop,z)-.702*rise(A-4,A,z)
const glassWidth=curve([D,7.492],[-30.42,7.118],[-29.57,6.538],[hatchTop,6.231],[-26,6.414],[-21,6.483],[-16,6.409],[frontTop,6.411],[-9,6.884],[-6.8,7.324],[A,7.882])
const backSeam=z=>rearCut(z,10.16)
function windowAt(s,z,y,off=0){
 const h=clamp((y-sill(z))/Math.max(.001,upperEdge(z)-sill(z)))
 let x=mix(shoulder(z),glassWidth(z),h)+.101*sin(h*pi)*rise(A,A-3,z)*rise(D,D+2,z)
 return [s*(x+off),y,rearCut(z,y)]
}
function cap(u,z){
 let h=crown(z),y=upperEdge(z),a=abs(u),w=glassWidth(z)
 return [u*w,h+.273*a**2.3*(1-a**8)*rise(hatchTop,D,z)-(h-y)*(.661*a*a+.339*a**7),mix(centerZ(z),backSeam(z),sq(u))]
}
// 09-11 am3uuw00007974. Keep the rear glass inside the painted lip.
// A–A is the joint to the roof under the spoiler, B–B is the quarter return.
const glassTop=hatchTop-.115,glassSide=.807
const gateSide=(z,s)=>.844+s*.022/glassWidth(z)
const gateFace=(u,z)=>up(cap(u,z),0,-.01*rise(glassTop,hatchTop,z),-.06*rise(glassTop,hatchTop,z))
for(let [id,m,z0,z1] of [['roof',paint,hatchTop,frontTop],['windshield',glass,frontTop,A],['backWindow',smoke,D,glassTop]]){
 shell(id,id)
 const w=id==='backWindow'?glassSide:1
 grid(m,68,45,(u,t)=>cap((2*u-1)*w,mix(z0,z1,t)))
 for(let s of S){
  if(id==='roof'){
   outline(seal,z=>up(cap(s*.91,z),0,.004),z0,z1,.052)
   outline(paint,z=>up(cap(s*.975,z),0,.004),z0,z1,.069)
  }else{
   grid(piano,6,43,(u,v)=>up(cap(s*w*mix(id==='windshield'?.936:.9,1,u),mix(z0,z1,v)),0,-.029))
   outline(seal,z=>cap(s*w*.988,z),z0,z1,.093)
  }
 }
 if(id!=='roof')for(let z of [z0,z1])outline(seal,u=>cap(u,z),-w,w,id==='backWindow'?.041:.087,68)
}
shell('roof')
const aerialSeat=cap(0,-26.32)
ball(piano,aerialSeat,[.292,.144,.581],[-.113,0,0])
rod(seal,up(aerialSeat,0,.013,-.065),up(aerialSeat,0,1.596,-1.612),.058,11,.026)
const post=curve([D,10.16],[-30.85,10.571],[-29,12.073],[-27.55,12.848],[-26.51,13.094],[-24.6,13.341],[-20,13.854],[-16.7,14.013],[-14.672,13.856],[-12.8,13.383],[-11,12.516],[-9.34,11.587],[-7.48,10.517],[-6.161,9.66],[-5.54,9.23],[A,9.17])
for(let s of S){
 const suffix=s>0?'L':'R',W=(z,t,o=0)=>windowAt(s,z,mix(sill(z),post(z),t),o)
 // Rear quarter fixed light has its thinnest section at the belt.
 const cut=[t=>D,t=>-24.681-2.129*t-.15*sin(pi*t)+.265*t**9,t=>-24.219+1.281*t,t=>-23.72+1.296*t,t=>-16.342-.898*t,t=>-14.74-.944*t,t=>-5.551-.691*t,t=>A]
 let names=['Cpillar','quarterGlass','frameR','doorGlassR','Bpillar','doorGlassF','mirrorBase']
 for(let [j,id] of names.entries()){
  const m=[paint,smoke,piano,smoke,piano,glass,piano][j]
  shell(id+suffix,id+' · '+suffix)
  grid(m,43,20,(u,v)=>W(mix(cut[j](v),cut[j+1](v),u),v))
  if(j>0)outline(seal,t=>W(cut[j](t),t,.015),0,1,.056,34)
 }
 shell('roof')
 grid(paint,164,17,(u,v)=>{
  let z=mix(D,A,u),q=windowAt(s,z,mix(post(z),upperEdge(z),v),.008+.091*sin(pi*v))
  return q
 })
 outline(paint,z=>cap(s,z),D,A,.102,119)
 outline(paint,z=>cap(s,z),frontTop,A,.146,65)
 outline(black,z=>W(z,1,.028),cut[1](1),-5.548,.078,98)
 outline(seal,z=>W(z,0,.021),cut[1](0),-5.524,.082,96)
 outline(seam,v=>W(-15.547-.922*v,v,.046),0,1,.029)
 outline(seam,v=>windowAt(s,-16.469,mix(post(-16.469),upperEdge(-16.469),v),.051),0,1,.024)
 outline(seam,v=>W(-24.49+1.282*v,v,.067),0,1,.021)
 outline(seam,v=>windowAt(s,-23.208+.21*v,mix(post(-23.208),upperEdge(-23.208),v),.055),0,1,.023)
 shell('mirror'+suffix)
 line(piano,[[s*7.89,9.45,-7.05],[s*8.151,9.553,-7.133],[s*8.795,9.89,-7.389]],.182,17)
 const Y=10.122,Z=-7.429
 // Mirror cap, rubber seal and recessed glass share a swept profile.
 const rounded=x=>Math.sign(x)*abs(x)**.741
 const mir=(t,r,d)=>{
   const a=rounded(cos(t*tau))*r,b=rounded(sin(t*tau))*r
   return [s*(9.092+1.014*a+.139*b+.065*d),Y+.539*b+.065*a-.057*a*a,Z+d-.229*a-.087*a*a]
 }
 const rings=[[.001,.602],[.26,.579],[.52,.488],[.757,.334],[.91,.141],[.988,-.116],[1,-.295],[.984,-.383],[.886,-.41],[.871,-.343],[.61,-.371],[.001,-.397]]
 const capArc=new T.CatmullRomCurve3(rings.slice(0,7).map(([r,d])=>V([r,d,0])))
 grid(piano,56,32,(u,v)=>{let {x,y}=capArc.getPoint(v);return mir(u,x,y)})
 for(let k=6;k<rings.length-1;k++){
   const a=rings[k],b=rings[k+1]
   grid(k<9?seal:alloy,56,2,(u,v)=>mir(u,mix(a[0],b[0],v),mix(a[1],b[1],v)))
 }
 outline(black,t=>mir(t,1.002,-.278),0,1,.017,55)
 const strip=t=>mir(-.027+.037*t,.284+.711*t,.61-.104*t-.628*t*t)
 outline(black,strip,0,1,.06,33)
 outline(glint,t=>up(strip(t),.016*s,.002,.029),0,1,.038,29)
 for(let j=0;j<10;j++)ball(beam,up(strip(.06+j*.091),.027*s,.005,.051),[.022,.021,.026],null,10)
}
shell('wipers','Front wipers')
// Both blades park along the base of the screen on this LHD layout.
for(let s of S){
 const blade=t=>up(cap(s*.43+(t-.5)*.763,A-.301-.163*t),0,.074,.039)
 line(black,sample(20,blade),.049,28)
 line(seal,sample(19,t=>up(blade(t),0,.041,.018)),.022,24)
 line(plastic,[up(cap(s*.427+.343,A),0,.073),up(cap(s*.427+.285,A-.068),0,.091),up(blade(.517),0,.084)],.042,16)
 box(black,up(blade(.519),0,.076),[.395,.094,.112],.04)
}
shell('backWindow')
for(let i=1;i<12;i++)outline(ringDark,t=>up(cap(t,mix(D,hatchTop,i/13)),0,.01,-.009),-.804,.804,.005,42)
shell('rearWiper','Rear wiper')
const bladeR=(t,d=0)=>up(cap(t,D+.225+.721*t),0,.059,-d)
rod(plastic,bladeR(0,-.048),bladeR(0,.214),.136,30)
ball(seal,bladeR(0,.188),[.223,.12,.085],undefined,24)
const backArm=t=>bladeR(.395*t,.195+.099*sin(t*pi))
line(black,sample(16,backArm),.092,24)
line(rubber,sample(17,t=>up(backArm(t),0,.06,0)),.038,21)
box(black,bladeR(.36,.142),[.394,.154,.201],.061,[0,.18,.154])
line(seal,sample(32,t=>bladeR(.153+t*.505,.019)),.044,44)
line(plastic,sample(34,t=>bladeR(.153+t*.503,.065+.092*sin(pi*t))),.049,42)
shell('cowl','Cowl')
belt(seal,t=>cap(t*2-1,A),t=>hoodAt(t*2-1,1),66)
for(let s of S)belt(paint,t=>edge(s,A),t=>lerp(hoodAt(s,1),cap(s,A),t),12)
// Five-door tail with a separate upper wing, twin tailpipes and split clear lenses.
const U2=10.28
const rx=curve([0,0],[5,5],[6.3,6.244],[7.6,7.381],[8.68,8.037],[9.66,8.316],[U2,8.39])
const rz=curve([0,-35.4],[2.5,-35.346],[4.8,-35.14],[6.2,-34.903],[7.33,-34.559],[8.759,-33.684],[9.67,-32.46],[U2,rear])
const rzSet=curve([lo,.41],[2.49,.239],[3.741,.05],[4.785,0],[5.028,.071],[5.316,.347],[5.633,.584],[6.09,.672],[7.44,.834],[8.92,1.043],[10.16,1.62])
const R=(a,y,d=0)=>{
 let u=abs(a),s=Math.sign(a)||1,c=rise(5.3,U2,u),b=rise(5.154,10.161,y),m=rise(8.17,10.16,y)
 let x=rx(u)+(sideX(D,y)-8.39)*c-.197*b*bell(u-6.61,1.561)
 x=mix(x,shoulder(D)*mix(u/U2,Math.sin(u*pi/(2*U2)),.379),m)
 let z=rz(u)+rzSet(y)*(1-c)+.21*b*bell(u-7.392,1.52)
 z=mix(z,cap(mix(u/U2,Math.sin(u*pi/(2*U2)),.379),D)[2],m)
 const wrap=rise(7.349,U2,u)
 x+=wrap*(sideX(D,y)-mix(sideX(D,y)-.197*b*bell(U2-6.61,1.561),shoulder(D),m))
 z-=wrap*.21*b*bell(U2-7.392,1.52)*(1-m)
 // Curved shelf below the lamp and a rolled leading edge on the
 // lower rear bumper. Both die out at the quarter-panel tangent.
 const release=rise(6.315,8.627,u)*rise(U2,9.745,u)
 x+=release*(.116*bell(y-4.623,.664)-.161*(1-rise(1.611,3.996,y)))
 z+=release*(.286*(1-rise(1.81,3.864,y))-.132*bell(y-4.829,.572))
 // Recess the hatch between the lamps and the bumper shelf.
 z+=.205*rise(5.37,5.84,y)*rise(8.186,6.844,y)*rise(6.85,5.26,u)
 z-=.092*bell(y-(8.14+.52*(u/6.4)**2),.379)*rise(7.3,5,u)
 let h=rise(6.45,U2,u)
 return [s*(x+h*d),y,z-(1-h)*d]
}
const tailLo=u=>2.038+.918*Math.sqrt(Math.max(0,1-sq((u-6.026)/.666)))-.475*rise(8.3,U2,u)
// 09-11, am3uuw00007974. The bumper rises on both sides of the
// liftgate below the lamps (C–C). The sill rolls up at the corners (D–D).
const tailEdge=a=>5.546+.136*Math.min(1,(a/5.1)**4)
const gateStart=tailEdge(5.1)+.03
const gateWidth=curve([gateStart,5.19],[5.835,5.561],[6.115,5.933],[6.665,6.141],[7.171,6.306],[7.93,6.443],[9.56,6.91],[9.92,7.18],[10.16,8.018])
const capU=a=>mix(a/U2,sin(a*pi/(2*U2)),.379)
const cheekWidth=h=>gateWidth(h)+.046+.027*rise(9.85,10.16,h)
const floorPoint=(u,h)=>{
 const a=u*gateWidth(h)
 return R(a,h+(tailEdge(a)+.03-gateStart)*rise(6.16,gateStart,h))
}
const perimeter=(m,f,depth,n)=>grid(m,n,2,(u,v)=>up(f(u),0,0,v*depth))
shell('bumperR','Rear bumper')
// Horizontal returns inside both rear corners support the push pins.
for(const s of S)for(const y of [6.748,7.004])
 grid(seal,26,3,(u,v)=>R(s*(9.446+.726*u),y,-.148*v))
grid(paint,160,46,(u,v)=>{
 const a=(2*u-1)*U2
 const top=mix(tailEdge(a)-.03,gateStart,rise(gateWidth(gateStart),cheekWidth(gateStart),abs(a)))
 return R(a,mix(tailLo(abs(a)),top,v))
})
const lowerAt=u=>{const a=(u*2-1)*gateWidth(gateStart);return R(a,tailEdge(a)-.03)}
perimeter(seal,lowerAt,.11,128)
shell('hatch','Liftgate')
grid(paint,128,88,(u,v)=>floorPoint(2*u-1,mix(gateStart,10.16,v)))
perimeter(seal,u=>floorPoint(2*u-1,gateStart),.11,128)
grid(seam,128,3,(u,v)=>up(lerp(lowerAt(u),floorPoint(2*u-1,gateStart),v),0,0,.11))
belt(paint,u=>floorPoint(2*u-1,10.16),u=>cap((2*u-1)*gateSide(D,-1),D),128)
for(const s of S){
 for(const [id,y0,y1] of [['bumperR',gateStart,8.08],[s>0?'quarterL':'quarterR',8.08,10.16]]){
  shell(id)
  const cheek=(u,h)=>R(s*mix(cheekWidth(h),U2,u),h)
  grid(paint,42,54,(u,v)=>cheek(u,mix(y0,y1,v)))
  perimeter(seal,t=>cheek(0,mix(y0,y1,t)),.09,54)
  if(y1===10.16)belt(paint,u=>cheek(u,y1),u=>cap(s*mix(gateSide(D,1),1,u),D),42)
 }
 shell('hatch')
 perimeter(seal,t=>floorPoint(s,mix(gateStart,10.16,t)),.09,88)
 grid(seam,88,3,(t,v)=>{
  const h=mix(gateStart,10.16,t)
  return R(s*mix(gateWidth(h),cheekWidth(h),v),h,-.09)
 })
 grid(seam,5,3,(u,v)=>up(lerp(R(s*mix(gateWidth(10.16),cheekWidth(10.16),u),10.16),cap(s*gateSide(D,2*u-1),D),v),0,0,.065))
}
badge(0,8.026,R(0,8.026)[2]-.076,1.282,-1,.118)
ball(piano,[0,6.502,R(0,6.502)[2]-.019],[.088,.094,.051])
box(piano,[0,5.675,R(0,5.675)[2]-.021],[1.422,.128,.194],.063)
shell('diffuser','Lower bumper insert')
const skirtR=(u,v,d=0)=>{
 let a=abs(u),x=u*(7.82+.51*(1-v)),base=tailLo(abs(x)),hi=4.329-.07*a**4-1.014*rise(.811,1.024,a)
 return R(x,mix(base,hi,v),.08+.14*bell(v-.918,.128)+d)
}
const valance=mat(0x404347,.254,.354)
grid(valance,166,29,(u,v)=>skirtR(2*u-1,v))
outline(seal,u=>skirtR(u,1,.032),-1,1,.026,94)
grid(divider,60,8,(u,v)=>R((u*2-1)*(4.157+.63*v),1.806+.557*v,.096+.103*sin(pi*v)))
for(const s of S){
 const arc=(t,r,d)=>R(s*(6.026+r*cos(t)),2.062+r*sin(t),d)
 grid(seal,36,5,(u,v)=>arc(pi*u,.638+.128*v,.162))
 grid(valance,44,6,(u,v)=>arc(pi*u,.721+.223*v,.144+.105*sin(pi*v)))
 outline(piano,a=>arc(a,.727,.169),0,pi,.026,35)
 const e=t=>R(s*(3.06+.517*t),2.449+1.713*t,.321)
 grid(valance,7,14,(u,t)=>up(e(t),s*u*.256,0,.273*u))
}
grid(piano,62,9,(u,v)=>R((u*2-1)*(3.069+.524*v),2.419+v*1.731,.259+.088*v))
box(black,[0,3.284,-35.636],[5.312,1.379,.196],.067)
box(plateRear(),[0,3.284,-35.746],[5.161,1.205,.05],.021)
function plateRear(){return mat(0xe9ecec,.19,.429)}
box(blue,[2.389,3.283,-35.78],[.336,1.176,.027],.014)
for(const x of [-1.964,1.962])cyl(steel,[x,3.313,-35.787],.046,.029,'z',13)
// Embossed MPS lettering. The rear plate is a display plate with no registration data.
const mps=(x,y,z,w,dir,m)=>{
 let paths=[[[0,0],[0,1],[.265,1],[.551,.343],[.83,1],[1.086,1],[1.086,0]],[[1.384,0],[1.384,1],[2.069,1],[2.232,.854],[2.232,.594],[2.106,.469],[1.391,.469]],[[3.343,1],[2.694,1],[2.501,.833],[2.501,.615],[2.633,.503],[3.188,.503],[3.316,.39],[3.316,.14],[3.116,0],[2.464,0]]]
 for(let pts of paths){
   const p=pts.map(([a,b])=>[x+dir*w*(a-1.65+.182*b),y+w*(b-.5),z])
   for(let j=0;j<p.length-1;j++)rod(m,p[j],p[j+1],.082*w,9)
   for(let q of p)ball(m,q,[.081*w,.081*w,.081*w],undefined,9)
 }
}
relief(black,'3 MPS',[-.132,3.281,-35.805],.712,3.314,'-z',.022,.061)
shell('hatch')
mps(-4.704,6.591,R(-4.704,6.591)[2]-.168,.407,-1,chrome)
const script=[[[0,0],[0,.84],[.85,.84],[.85,0]],[[.421,0],[.421,.82]],[[1.08,.84],[1.79,.84],[1.79,0],[1.08,0],[1.08,.45],[1.79,.45]],[[2,.84],[2.761,.84],[2,0],[2.783,0]],[[3,.84],[3.754,.84],[3.754,0],[3,0],[3,.84]],[[3.754,.84],[3.754,1.21]],[[4,.84],[4.75,.84],[4.75,0],[4,0],[4,.45],[4.75,.45]],[[5.12,1.176],[6,1.176],[6,.61],[5.287,.61],[6,.61],[6,0],[5.12,0]]]
for(const stroke of script){
 const ps=stroke.map(([x,y])=>R(5.694-.322*(x+.23*y),6.423+.322*y,.072))
 for(let i=1;i<ps.length;i++)rod(chrome,ps[i-1],ps[i],.024,8)
}
shell('smile')
mps(5.165,5.332,F(5.165,5.332)[2]+.337,.195,1,bright)
for(let s of S){
 let label=s>0?'L':'R'
 shell('reflector'+label,'Rear reflector · '+label)
 const ref=(u,v,d)=>R(s*(3.919+2.991*u+.173*(1-v)*(1-u)-.366*v*u),3.553+.061*sin(pi*u)+.109*u+v*(.391-.119*u),d)
 // Seat the reflector seal and its two studs against the valance.
 for(const t of [0,1]){
  grid(seal,32,3,(u,d)=>ref(u,t,mix(.125,.279,d)))
  grid(seal,8,3,(v,d)=>ref(t,v,mix(.125,.279,d)))
 }
 for(const t of [.16,.815])rod(black,ref(t,.5,.27),ref(t,.5,-.034),.063)
 grid(seal,34,6,(u,v)=>ref(u,v,.276))
 grid(red,34,7,(u,v)=>ref(.033+.932*u,.141+.736*v,.317+.046*sin(pi*v)))
 const rearPrism=mat(0xba1420,.32,.256)
 for(let i=0;i<44;i++)grid(i%2?red:rearPrism,2,4,(u,v)=>ref(.054+.899*(i+u)/44,.193+.613*v,.354+.031*sin(pi*v)+.009*sin(pi*u)))
 outline(chrome,u=>ref(u,.107,.326),.049,.961,.014,30)

 shell('tail'+label,'Tail lamp · '+label)
 // Clear, split BL tail lights. The inboard reverse lamp sits in the hatch
 // and the brake / indicator optics wrap around the quarter panel.
 const low=curve([0,7.421],[.073,7.466],[.29,7.54],[.447,7.656],[.652,7.86],[.822,8.082],[.941,8.412],[1,9.042])
 const high=curve([0,7.529],[.064,8.303],[.158,8.788],[.295,9.121],[.487,9.296],[.681,9.354],[.872,9.335],[.965,9.285],[1,9.113])
 const border=.315
 function ta(u,v,d=.149){
  const y=mix(low(u),high(u),v)
  const a=3.73+8.38*u+.474*v*bell(u-border,.238)+.147*v*(1-u)**4+.46*rise(.61,1,u)
  const q=a>U2?side(s,D+a-U2,y):R(s*a,y)
  const theta=pi*.5*rise(6.048,10.046,a)
  // Taper the lens, seal and reflector together as they wrap onto the wing.
  const depth=d*(.854-.367*rise(6.74,10.61,a))
  return up(q,s*depth*sin(theta),0,-depth*cos(theta))
 }
 const frame=(a,b,j,k,m,d)=>{
  grid(m,65,18,(u,v)=>ta(mix(a,b,u),mix(j,k,v),d+.039*sin(pi*u)*sin(pi*v)))
 }
 const brightWhite=mat(0xc8d1da,.51,.245),chromeGrey=mat(0x666e79,.701,.24),ruby=mat(0xb20815,.332,.186,{emissive:0x3f0002,emissiveIntensity:.35}),spark=mat(0xff5150,.27,.158),deep=mat(0x51060b,.33,.2),ice=mat(0x9ab2c9,.177,.073,{transparent:true,opacity:.176,depthWrite:false})
 for(let [out,a,b] of [[0,0,border-.0045],[1,border+.0045,1]]){
  frame(a,b,0,1,seal,.052)
  frame(a+.004,b-.004,.042,.958,chromeGrey,.089)
  frame(a+.011,b-.012,.081,.919,brightWhite,.103)
  for(let v of [0,1]){
    outline(seam,u=>ta(u,v,.066),a,b,.032,61)
    outline(polished,u=>ta(u,mix(.081,.919,v),.128),a+.006,b-.009,.018,55)
    belt(seal,u=>ta(mix(a,b,u),v,-.009),u=>ta(mix(a,b,u),v,.056),52)
  }
  for(let t of [a,b]){
    outline(seam,v=>ta(t,v,.077),0,1,.023,19)
    belt(ringDark,v=>ta(t,v,.071),v=>ta(t,v,.162),16)
  }
  // pressed prismatic cells beneath the cover
  const count=out?52:26
  for(let n=0;n<count;n++){
    const start=mix(a+.014,b-.013,n/count),end=mix(a+.014,b-.013,(n+1)/count)
    grid(n%6===0?polished:brightWhite,2,8,(u,v)=>ta(mix(start,end,u),.114+.773*v,.144+.011*sin(u*pi)+.016*sin(v*pi)))
  }
  grid(ice,64,22,(u,v)=>ta(mix(a,b,u),v,.142+.166*(sin(pi*u)*sin(pi*v))**.657))
 }
 // The clear BL hatch lamp has an elongated inboard insert and a red
 // return around the outside of the wing. Keep the hatch split visible.
 const sideRed=(u,v)=>ta(mix(.813-.075*v,.987,u),.063+.872*v,.171+.032*sin(pi*v))
 grid(ruby,24,14,sideRed)
 for(let k=0;k<14;k++)grid(k%3?red:deep,2,6,(u,v)=>sideRed(.034+.914*(k+u)/14,.083+.822*v))
 outline(polished,t=>sideRed(0,t),.02,.99,.021)
 grid(ringDark,44,6,(u,v)=>ta(.019+.28*u,.041+.113*v,.168))
 // Fluted inboard reverse insert and a narrow red lower reflector.
 for(let j=0;j<24;j++)grid([beam,brightWhite,reflector,chromeGrey][j%4],3,7,(u,v)=>
  ta(.034+.01076*(j+u)+.018*(1-v),.173+.641*v,.188+.013*sin(u*pi)+.026*sin(pi*v)))
 grid(ruby,29,8,(u,v)=>ta(.025+.154*u+.026*v,.148+.164*v,.221))
 for(let k=0;k<3;k++)outline(k%2?red:chrome,u=>ta(u,.183+.051*k,.239),.05,.164,.008,18)
 const dish=(t,v,radius,isRed,led=false)=>{
  // Fit circular reflectors in a rear elevation while following the lens depth.
  const [xc,yc]=ta(t,v,.211)
  const ring=(a,r,d)=>{
   const x=s*xc+radius*r*cos(a),y=yc+radius*r*sin(a)
   let left=t>border?border+.011:.035,right=t>border?.708:border-.013,p
   for(let i=0;i<13;i++){
    const q=(left+right)/2,w=clamp((y-low(q))/(high(q)-low(q)))
    p=ta(q,w,d)
    if(s*p[0]<x)left=q;else right=q
   }
   return p
  }
  grid(ringDark,52,4,(u,w)=>ring(tau*u,w,.18))
  for(let j=0;j<36;j++)grid(isRed?j%2?deep:ruby:j%3?reflector:brightWhite,2,4,(u,w)=>ring(tau*(j+u)/36,.035+.879*w,.183+.049*w*w+.012*sin(u*pi)))
  for(let [r,d,m,w] of [[.979,.203,steel,.028],[.89,.231,brightWhite,.022],[.763,.237,isRed?ruby:polished,.038],[.435,.231,chrome,.021]])outline(m,a=>ring(a,r,d),0,tau,w,46)
  grid(isRed?ruby:polished,40,6,(u,w)=>ring(tau*u,.412*w,.235+.041*(1-w*w)))
  for(let j=0;j<(led?16:8);j++){
   let a=tau*j/(led?16:8)
   ball(brightWhite,ring(a,.59,.24),led?[.043,.041,.041]:[.028,.028,.026],undefined,8)
  }
 }
 dish(.249,.571,.167,false)
 dish(.456,.521,.673,false,true)
  
 outline(seam,v=>ta(border,v,.19),0,1,.039,29)
 shell('quarter'+label)
 groove(s,[[D,7.988],[-30.93,7.387],[-30.355,6.652],[-29.672,6.011],[-28.618,5.846]],.016)
 const sidePoint=(u,z)=>gateFace(s*mix(gateSide(z,1),1,u),z)
 grid(paint,12,88,(u,v)=>sidePoint(u,mix(D,hatchTop,v)))
 grid(seal,88,3,(u,v)=>up(sidePoint(0,mix(D,hatchTop,u)),0,-.055*v,.055*v))
 shell('hatch')
 grid(paint,6,88,(u,v)=>{
  const z=mix(D,hatchTop,v)
  return gateFace(s*mix(glassSide,gateSide(z,-1),u),z)
 })
 grid(seal,88,3,(u,v)=>{
  const z=mix(D,hatchTop,u)
  return up(gateFace(s*gateSide(z,-1),z),0,-.055*v,.055*v)
 })
 grid(seam,88,3,(u,v)=>{
  const z=mix(D,hatchTop,u)
  return up(gateFace(s*gateSide(z,2*v-1),z),0,-.055,.055)
 })
}
shell('hatch')
grid(paint,68,12,(u,v)=>gateFace((2*u-1)*glassSide,mix(glassTop,hatchTop,v)))
grid(seal,68,3,(u,v)=>up(gateFace((2*u-1)*gateSide(hatchTop,-1),hatchTop),0,-.076*v))
shell('roof')
grid(seal,68,3,(u,v)=>up(cap(2*u-1,hatchTop),0,-.086*v))
grid(seam,68,3,(u,v)=>up(cap(2*u-1,hatchTop),0,-.086,-.06*v))
shell('spoiler','Roof spoiler')
const wing=(u,v)=>{
 const a=abs(u),p=cap(u,hatchTop)
 return [u*(6.231+.189*sin(pi*v)-.061*v),p[1]+.207*sin(pi*v)+.231*v-.178*a**4*v,p[2]-v*(3.022+.501*a*a)]
}
grid(paint,72,24,(t,v)=>wing(2*t-1,v))
const winglow=(u,v)=>up(wing(u,v),0,-.068-.171*sin(pi*v)-.086*v,0)
grid(piano,64,12,(t,v)=>winglow(2*t-1,v))
for(let i of [0,1]){
 belt(paint,u=>wing(2*u-1,i),u=>winglow(2*u-1,i),62)
 const s=i*2-1
 const cheek=(u,v,r)=>{
  const p=wing(s*(1-.049*r),u),q=up(cap(s*(1-.049*r),hatchTop-1.052*u),0,.026*u,-.128*u)
  return up(lerp(p,q,v),s*.123*sin(pi*v),.075*sin(pi*v),-.196*u*sin(pi*v))
 }
 grid(paint,36,14,(u,v)=>cheek(u,v,0))
 grid(piano,36,14,(u,v)=>cheek(u,v,1))
 grid(paint,12,14,(u,v)=>cheek(1,v,u))
}
outline(red,u=>up(winglow(u,.876),0,-.051,-.012),-.434,.434,.068,39)
