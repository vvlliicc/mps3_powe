import {S,pi,tau,cos,sin,mix,abs,sample,curve,mat,black,seal,piano,alloy,chrome,steel,amber,seam,grid,line,box,ball,tor,badge,cyl} from '../bl/kit.js'
import {relief} from '../bl/relief.js'
const enamel=mat(0xc50c1b,.37,.18),ruby=mat(0x96000b,.34,.123),stop=mat(0xe91e24,.34,.16)
const reflector=mat(0xc6cbd4,.739,.21),lens=mat(0xb5d3e1,.351,.075,{transparent:true,opacity:.195,depthWrite:false})
const projector=mat(0x405269,.71,.084),bowl=mat(0x34393f,.622,.185),mesh=mat(0x23282c,.45,.357)
const smoke=mat(0x171b22,.45,.207),blue=mat(0x24374b,.429,.061),quartz=mat(0xdde5ee,.68,.134),silver=mat(0x868b94,.81,.254)
const path=(m,f,r=.022,n=28)=>line(m,sample(n,f),r,n*2)
const surround=(m,f,r=.025,d=.0)=>{
 for(const b of [0,1]){
  path(m,t=>f(t,b,d),r)
  path(m,t=>f(b,t,d),r,12)
 }
}
// Glass, stepped bezels, individual reflector flutes and projector optics are
// drawn in the same curved coordinate system as the quarter panel.
function optic(at,x,y,r,kind='beam',scale=1){
 const tail=kind==='red'||kind==='ring',dark=kind==='beam',turn=kind==='turn'
 const clear=kind==='clear'||kind==='ring',park=kind==='park'
 const point=(t,a,d)=>at(x+cos(t*tau)*r*a*.118*scale,y+sin(t*tau)*r*a,d)
 const ring=(a,b,d,e,m,n=44)=>grid(m,n,2,(u,v)=>point(u,mix(a,b,v),mix(d,e,v)))
 ring(.83,1.02,.091,.057,smoke)
 ring(.82,.953,.13,.099,chrome)
 ring(.72,.82,.093,.129,tail?ruby:bowl)
 ring(.01,.734,.084,.111,tail?enamel:turn?amber:dark?smoke:reflector)
 for(let i=0;i<26;i++){
  // Alternating specular faces around a recessed projector and stepped reflector.
  grid(tail?i%2?stop:ruby:turn?amber:i%2?silver:quartz,2,2,(u,v)=>point((i+u*.911)/26,mix(.407,.755,v),.111+.019*sin(pi*u)+.009*v))
 }
 ring(.384,.49,.146,.118,tail&&!clear?ruby:chrome)
 ring(0,.397,.174,.143,clear?quartz:tail?stop:dark?projector:turn||park?amber:reflector)
 if(tail){
  for(let i=0;i<15;i++){
   grid(i%3===1?enamel:stop,8,3,(u,v)=>point((i+v*.383*cos(tau*u))/15,.62+.107*v*sin(tau*u),.153-.021*v*v))
  }
 }else if(dark){
  ring(.292,.397,.152,.151,smoke)
  ring(.009,.303,.182,.153,blue)
  path(quartz,t=>point(.153+.218*t,.239,.174),.012,14)
 }else{
  for(let i=1;i<5;i++)ring(.084*i,.084*i+.032,.178-.007*i,.175-.007*i,i%2?chrome:steel)
 }
 ring(0,.36,.185,.15,lens)
 path(chrome,t=>point(t,.907,.135),.011,34)
}
function lamps(g,dir,s){
 const {bk,piece,end,color}=g,front=dir===1
 piece((front?'head':'tail')+(s>0?'L':'R'),(front?'Headlamp':'Rear combination lamp')+(s>0?' · left':' · right'))
 const at=(x,y,d)=>end(dir,x*s,y,d)
 // Upper/lower edges are measured in normalized half-widths in front elevation.
 const outline=front?bk?
  [[.475,5.09,5.19],[.534,5.114,5.899],[.611,5.123,6.358],[.766,5.228,6.681],[.909,5.421,6.87],[.969,5.92,6.99],[.996,6.771,6.807]]:
  [[.445,5.211,5.271],[.511,5.204,5.988],[.599,5.24,6.36],[.787,5.299,6.465],[.92,5.487,6.61],[.988,6.08,6.69],[.997,6.592,6.61]]:
  bk?[[.417,6.912,7.03],[.462,6.912,7.86],[.538,6.947,8.556],[.696,7.01,8.787],[.889,7.16,8.916],[.973,7.66,8.957],[.998,8.835,8.88]]:
  [[.389,6.91,7.04],[.434,6.9,7.922],[.501,6.92,8.466],[.676,6.98,8.608],[.875,7.08,8.649],[.967,7.434,8.631],[.999,8.398,8.417]]
 const lower=curve(...outline.map(([x,y])=>[x,y])),upper=curve(...outline.map(([x,,y])=>[x,y]))
 const project=(u,v,d=.0)=>{
  const x=mix(outline[0][0],outline.at(-1)[0],1-(1-u)**1.68)
  return at(x,mix(lower(x),upper(x),v),d)
 }
 grid(bk?smoke:front?bowl:silver,47,12,(u,v)=>project(u,v,.041))
 surround(black,project,.051,.051)
 surround(steel,project,.019,.094)
 for(let i=0;i<64;i++){
  const x=i/64
  const m=bk?(i%3===0?bowl:piano):front?(i%3===0?silver:bowl):(i%3===0?reflector:steel)
  grid(m,2,3,(u,v)=>project(x+.014*u,v,.047+.008*sin(pi*u)))
 }
 path(chrome,u=>project(u,.079,.073),.027)
 path(bk?bowl:chrome,u=>project(u,.935,.082),bk?.031:.022)
 if(front){
  if(bk){
   optic(at,.609,5.754,.514,'reflector')
   optic(at,.749,5.933,.621)
   optic(at,.88,6.11,.499,'turn',.853)
  }else{
   optic(at,.566,5.768,.519,'reflector')
   optic(at,.704,5.872,.537)
   optic(at,.826,5.964,.46,'reflector',.923)
   optic(at,.922,6.133,.303,'turn',.84)
  }
 }else{
  if(bk){
   optic(at,.546,7.787,.712,'ring')
   optic(at,.714,7.872,.661,'park',.892)
   optic(at,.866,8.026,.753,'ring',.887)
  }else{
   // The boot carries the inboard red and reverse optics. The other pair stays on the wing.
   optic(at,.492,7.677,.621,'clear',.816)
   optic(at,.605,7.769,.711,'red',.845)
   optic(at,.738,7.761,.568,'park',.836)
   optic(at,.863,7.869,.734,'red',.826)
  }
  for(let i=0;i<13;i++)path(bk?bowl:ruby,t=>project(.753+i*.016,t*.63+.196,.089),.013,6)
  path(seam,t=>{
   const x=bk?.636-.021*t:.67+.033*t
   return at(x,mix(lower(x),upper(x),t),.228)
  },.024)
 }
 grid(lens,43,14,(u,v)=>project(u,v,.183+.048*sin(v*pi)*sin(u*pi)))
}
function honeycomb(f,a,b){
 // Each hexagon shares three edges with its neighbors.
 for(let i=0;i<a;i++)for(let j=0;j<b;j++){
  const x=(i+.5)/a,y=(j+.512+(i%2)*.5)/(b+.51)
  for(let k=0;k<3;k++)grid(mesh,1,1,(u,v)=>{
   const t=(k+u)*pi/3
   return f(x+cos(t)*(.636-.135*v)/a,y+sin(t)*(.56-.127*v)/(b+.51),.072)
  })
 }
}
function intake(f,r=.045,frame=black){
 grid(seam,46,11,(u,v)=>f(u,v,.033))
 surround(frame,f,r,.084)
 for(const e of [0,1]){
  grid(mesh,40,3,(t,v)=>f(t,e,mix(.041,.128,v)))
  grid(mesh,12,3,(t,v)=>f(e,t,mix(.041,.128,v)))
 }
}
function plate(g,front,y){
 const {end,F,R}=g,dir=front?1:-1,z=end(dir,0,y,.135)[2]
 box(black,[0,y,z],[4.99,1.126,.077],.035)
 box(piano,[0,y,z+.051*dir],[4.782,.984,.041],.019)
 if(front)relief(alloy,'MPS',[0,y,z+.094],.581,2.189,'z',.031,.131)
 else{
  const paths=[[[0,1],[0,0],[.463,.593],[.924,0],[.924,1]],[[1.25,1],[1.25,0],[1.967,0],[2.1,.116],[2.1,.414],[1.982,.51],[1.25,.51]],[[3.223,.023],[2.534,.023],[2.432,.135],[2.432,.397],[2.551,.478],[3.087,.478],[3.214,.59],[3.214,.871],[3.11,1],[2.403,1]]]
  for(const a of paths)line(alloy,a.map(([x,b])=>[(1.646-x+b*.16)*.645,y+.292-b*.578,z-.102]),.058,34)
 }
 for(const s of S)cyl(steel,[2.177*s,y+.307,z+dir*.077],.047,.018,'z',12)
}
function nose(g){
 const {bk,end,color,piece}=g
 piece('grille','Radiator grille','skin','bumper')
 const bar=(u,v,d=.096)=>{
  const t=u*2-1
  const x=t*(bk?.242+.189*v:.282+.146*v)
  const y=mix((bk?4.73:4.69)+(bk?.283:.397)*t*t,6.362-.144*t*t,v)
  return end(1,x,y,d)
 }
 intake(bar,.057,bk?color:seam)
 for(const e of [0,1]){
  const w=e?1:-1
  grid(color,12,8,(u,v)=>end(1,w*((bk?.242+.189*v:.282+.146*v)+.061*u),mix(bk?5.01:5.08,6.215,v),.124+.023*sin(pi*u)))
  path(bk?color:steel,v=>bar(e,v,.147),.059)
 }
 if(!bk)honeycomb(bar,33,7)
 const blade=(u,v,d)=>bar(u,(bk?.46:.397)+v*(bk?.149:.105)+(bk?.037:.269)*abs(u*2-1)**1.238,d+.02*sin(v*pi))
 grid(bk?color:chrome,42,6,(u,v)=>blade(u,v,.156))
 path(bk?color:steel,u=>blade(u,1,.151),.031)
 path(bk?color:chrome,u=>bar(u,0,.136),bk?.067:.037)
 badge(0,bk?5.559:5.52,bar(.5,.52,.223)[2],1.42,1,.225)
 piece('lowerGrille','Lower air intake','skin','bumper')
 const inlet=(u,v,d=.089)=>{
  const t=u*2-1
  const x=t*((bk?.515:.381)+(bk?.071:.065)*v-.021*Math.pow(2*v-1,8))
  return end(1,x,mix((bk?2.005:2.11)+.214*t**4,(bk?4.525:4.218)-.198*t*t,v),d)
 }
 intake(inlet,.065,bk?piano:mesh)
 if(bk){
  honeycomb(inlet,53,11)
  for(let i=1;i<=4;i++)path(black,u=>inlet(u,.165*i,.093),.022)
  path(color,u=>inlet(u,1,.128),.072)
 }else honeycomb(inlet,35,10)
 path(color,u=>inlet(u,0,.128),.063)
 plate(g,true,bk?3.86:3.712)
 for(const s of S){
  piece('fog'+(s>0?'L':'R'),'Fog lamp and bezel · '+(s>0?'left':'right'),'skin','bumper')
  const f=(u,v,d)=>{
   const t=abs(2*v-1)**6
   const x=mix((bk?.625:.524)+(bk?-.028:.058)*v+.018*t,(bk?.928:.953)+.025*v-.043*t,u)
   return end(1,x*s,mix((bk?2.419:2.22)+.101*u+.159*u**5,(bk?3.617:3.736)+.052*u-.147*u**4,v),d)
  }
  intake(f,.051)
  for(let i=1;i<4;i++)path(mesh,u=>f(u,i/4,.089),.052)
  path(color,u=>f(u,0,.144),.074)
  if(bk){
   const slit=(u,v,d=.157)=>f(.119+.773*u,.144+.488*v,d)
   grid(reflector,12,8,slit)
   for(let i=1;i<13;i++)path(i%2?chrome:steel,t=>slit(i/13,t,.185),.022,6)
   surround(black,slit,.032,.182)
  }else{
   optic((x,y,d)=>end(1,s*x,y,d+.042),.81,3.032,.558,'reflector',.928)
   path(piano,t=>end(1,s*(.811+.068*cos(t*tau)),3.032+.59*sin(t*tau),.136),.057)
  }
  path(seam,t=>end(1,s*(.989+.011*Math.sin(t*pi/2)),5.694-.014*t,.014),.018)
  if(!bk)path(amber,t=>end(1,s*(.918+.064*t),5.053+.121*t,.047),.073,14)
 }
}
// Form a separate opening around each tailpipe in the bumper skin and the insert.
// Keep the two layers registered by applying the same contour in body coordinates.
function exhaustRelief(g,t,y,d=0){
 const p=g.end(-1,t,y,d)
 if(y>3.446 || (g.bk&&t<0))return p
 const dx=(abs(p[0])-(g.bk?5.017:5.191))/(g.bk?1.039:1.249)
 if(abs(dx)>=1)return p
 const ceiling=(g.bk?3.121:2.958)
 const rise=(ceiling-g.sill)*Math.sqrt(1-dx**4)
 return g.end(-1,t,y+rise*(3.446-y)/(3.446-g.sill),d)
}
function stern(g){
 const {bk,end,piece,color,R}=g
 piece('trunkTrim',bk?'Liftgate garnish':'Boot garnish','skin','backBumper')
 const y=bk?8.27:8.769
 badge(0,y,end(-1,0,y,.076)[2],1.073,-1,.129)
 for(const s of S){
  const f=t=>end(-1,s*(.616-.017*t-.115*(1-t)**5),(bk?5.62:5.872)+(bk?3.985:3.59)*t,.031)
  path(seam,f,.021)
  path(seam,t=>end(-1,s*t*.494,(bk?5.615:5.871)+.024*t*t,.021),.024)
  path(color,t=>end(-1,s*t*.392,(bk?6.51:7.855)-.061*t*t,.086),.075)
  const mx=bk?.423:.419,my=bk?6.321:6.42
  const text=s>0?(bk?'MAZDA3':'MAZDA6'):'MPS'
  const span=s>0?1.52:.944
  // Split into letters to follow the curvature of each hatch or boot lid.
  for(let i=0;i<text.length;i++){
   const x=s*mx+span*(.5-(i+.5)/text.length)/8.38
   const pt=end(-1,x,my+.051*(x*s-mx),.062)
   relief(chrome,text[i],pt,.214,.855*span/text.length,'-z',.072,.186)
  }
 }
 if(!bk){
  const edge=(u,v,d)=>end(-1,(u*2-1)*(.321+.065*v),6.276+1.611*v+.064*(u*2-1)**2,d)
  grid(mesh,22,6,(u,v)=>edge(u,v,.022))
  surround(steel,edge,.032,.061)
  path(chrome,t=>edge(t,1,.131),.065)
  plate(g,false,6.998)
 }
 piece('valance','Lower rear valance','skin','backBumper')
 if(bk){
  const f=(u,v,d)=>exhaustRelief(g,(2*u-1)*(.73-.071*v),mix(1.69,4.984-.061*(2*u-1)**2,v),d)
  intake(f,.073,mesh)
  for(let i=0;i<3;i++)path(mesh,t=>f(t,.124+i*.093,.102),.028)
  plate(g,false,4.013)
 }
 for(const s of S){
  piece('valance','Lower rear valance','skin','backBumper')
  if(!bk){
   const f=(u,v,d)=>exhaustRelief(g,s*mix(.209+.091*v,.936-.036*v,u),mix(1.552,3.545-.432*u**5-.472*(1-u)**7,v),d)
   intake(f,.066,bowl)
  }
  path(ruby,t=>end(-1,s*mix(bk?.321:.599,bk?.552:.83,t),bk?4.505:3.024,.167),.111)
  path(stop,t=>end(-1,s*mix(bk?.339:.604,bk?.54:.824,t),bk?4.545:3.057,.251),.044)
  if(bk&&s===-1)continue
  const x=s*(bk?5.017:5.191),y=bk?2.321:2.17
  const z=end(-1,x/8.3,y,.145)[2]
  // A return flange, open through the middle, replaces the solid recess.
  grid(black,48,4,(t,v)=>[x+(bk?.797:.986)*cos(t*tau),y+.666*sin(t*tau),z+.037+v*.449])
  piece(s>0?'exitL':'exitR',s>0?'Left exhaust finisher':'Right exhaust finisher','exhaust','exhaust','Outlet trim at the rear valance.',{inlet:[x,y,z]})
  const oval=(t,d,r)=>[x+(bk?.582:.785)*r*cos(t*tau),y+.467*r*sin(t*tau),z-d]
  // Form the inlet collar down to the round tailpipe before flaring to the oval.
  grid(steel,48,8,(t,v)=>[x+mix(.325,bk?.582:.785,v)*cos(t*tau),y+mix(.325,.467,v)*sin(t*tau),z+.115*(1-v)])
  grid(steel,48,7,(t,v)=>oval(t,.315*v,1))
  path(chrome,t=>oval(t,.319,1),.071,45)
  grid(seam,48,2,(t,v)=>oval(t,.256,v))
 }
}
export function fascia(g){
 for(const dir of S){
  const f=dir>0
  g.piece(f?'bumperF':'bumperR',f?'Front bumper cover':'Rear bumper cover','skin',f?'bumper':'backBumper')
  const face=(u,v,d=0)=>{
   const x=sin((u-.5)*pi),y=g.capHeight(f?g.F:g.R,abs(x))
   return f?g.end(dir,x,mix(g.sill,y,v),d):exhaustRelief(g,x,mix(g.sill,y,v),d)
  }
  grid(g.color,140,43,face)
  path(f?seal:g.color,t=>face(t,.016,.026),.081,77)
  path(f?seam:g.color,t=>face(t,1,.008),.017,97)
  if(f)path(g.color,t=>face(t,.077,.019),.046,73)
  for(const s of S)lamps(g,dir,s)
 }
 nose(g)
 stern(g)
}
