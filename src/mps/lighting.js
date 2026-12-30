import {S,pi,tau,cos,sin,mix,smooth,abs,sample,curve,mat,black,seal,piano,alloy,chrome,steel,amber,seam,grid,line,box,ball,tor,badge,cyl} from '../bl/kit.js'
import {relief} from '../bl/relief.js'
const enamel=mat(0xc50c1b,.37,.18),ruby=mat(0x96000b,.34,.123),stop=mat(0xe91e24,.34,.16)
const reflector=mat(0xc6cbd4,.739,.21),lens=mat(0x9eb8c9,.22,.068,{transparent:true,opacity:.124,depthWrite:false})
const projector=mat(0x405269,.71,.084),bowl=mat(0x34393f,.622,.185),mesh=mat(0x52585e,.33,.436)
const smoke=mat(0x171b22,.45,.207),blue=mat(0x24374b,.429,.061),quartz=mat(0xdde5ee,.68,.134),silver=mat(0x868b94,.81,.254)
const path=(m,f,r=.022,n=28)=>line(m,sample(n,f),r,n*2)
const surround=(m,f,r=.025,d=.0)=>{
 for(const b of [0,1]){
  path(m,t=>f(t,b,d),r)
  path(m,t=>f(b,t,d),r,12)
 }
}
// Individual reflectors share a clear cover but have different depths and
// silvering. Keep the dipped-beam projector behind its rolled retaining lip.
const metalBright=mat(0xdbe4e9,.84,.138),metalDark=mat(0x42434b,.68,.158)
const stopGlass=mat(0x9f020a,.4,.144,{emissive:0x280002,emissiveIntensity:.41})
const absDark=mat(0x101216,.23,.328)
function optic(at,x,y,r,kind='beam',scale=1){
 const red=kind==='red', dark=kind==='beam', blink=kind==='turn',fog=kind==='fog'
 const point=(t,a,d)=>at(x+cos(t*tau)*r*a*.118*scale,y+sin(t*tau)*r*a,d)
 const ring=(a,b,d,e,m,n=48)=>grid(m,n,2,(u,v)=>point(u,mix(a,b,v),mix(d,e,v)))
 ring(.84,1.02,.124,.045,smoke)
 ring(.81,.935,.159,.121,dark||red?metalBright:chrome)
 ring(.729,.81,.098,.156,dark?metalDark:metalBright)
 const wall=dark?.704:.784
 ring(.0,wall,.066,.119,red?ruby:dark?projector:quartz)
 if(dark){
  ring(.53,.718,.141,.117,chrome)
  ring(.466,.564,.138,.157,smoke)
  grid(blue,42,9,(u,v)=>point(u,.489*v,.198-.053*v*v))
  path(quartz,t=>point(.084+.262*t,.374,.181),.012,16)
  path(silver,t=>point(.575+.294*t,.329,.182),.018,16)
  return
 }
 // Large facets along the sidewalls, smaller steps at top and bottom.
 for(let i=0;i<20;i++){
  const m=red?[ruby,stopGlass,enamel,stopGlass]:[metalBright,chrome,reflector,quartz]
  grid(m[i%4],3,4,(u,v)=>point((i+u)/20,mix(.104,wall,v),.077+.059*v*v+.009*sin(pi*u)))
 }
 if(red){
  // Facets remain visible through the unlit red filter.
  for(let j=0;j<26;j++){
   grid([ruby,stopGlass,enamel,stopGlass][j%4],3,4,(u,v)=>
    point((j+u)/26,mix(.209,.714,v),.17-.024*v+.009*sin(pi*u)))
  }
  ring(.339,.415,.175,.17,ruby)
  ring(0,.219,.191,.165,enamel)
  // Curved reflection across the coloured insert.
  path(stop,t=>point(.059+.387*t,.596,.157),.027,26)
  path(quartz,t=>point(.102+.192*t,.636,.16),.013,19)
 }else{
  const lamp=blink?amber:fog?blue:silver
  ring(0,blink?.365:.26,.151,.127,lamp)
  ring(.228,.296,.159,.131,blink?amber:chrome)
  if(blink)ring(.602,.716,.143,.137,amber)
  for(let k=0;k<3;k++)path(steel,t=>point(.538+t*.435,.457+.114*k,.149),.012,18)
 }
 path(metalBright,t=>point(t,.901,.145),.012,40)
}
// Trace a single continuous joint from the wheel opening around the
// corner to the actual lamp gasket. These are styling estimates, in dm.
// The seam is tangent in side elevation where the two panels join.
// Quadratic width along the return cancels the square root in end().
function bumperJoint(g,dir,s,x,height){
 const {bk,axFront,axRear,A,arch,side,end,piece}=g,front=dir===1
 piece(front?'bumperF':'bumperR')
 const z0=front?axFront:axRear,y0=front?(bk?5.81:5.63):(bk?6.434:6.564)
 const y1=front?(bk?5.56:5.48):(bk?5.35:5.45)
 const z1=(front?0:-A)+dir*Math.sqrt(arch**2-(y1-3.28)**2)
 const flank=t=>side(s,mix(z1,z0,t),mix(y1,y0,front?smooth(t):t**5),.005+.004*smooth(5*t))
 const wrap=(t,y)=>end(dir,s*(1-(1-x)*t*t),y,.009+.032*t**4)
 const run=abs(wrap(.001,y0)[2]-z0)*1000,span=abs(z1-z0)
 const slope=front?0:5*(y0-y1)*run/span
 const corner=t=>wrap(t,mix(y0,height,t*t)+slope*t*(1-t))
 // Keep the interpolating spline's control points equally spaced in Z
 // through the join, including the short return by the GG tail lamp.
 const n=Math.ceil(span/.04),m=Math.ceil(run/.04)
 line(seam,[...sample(n,flank),...sample(m,corner).slice(1)],.017,2*(n+m))
}
function lamps(g,dir,s){
 const {bk,piece,end,color}=g,front=dir===1
 piece((front?'head':'tail')+(s>0?'L':'R'),(front?'Headlamp':'Rear combination lamp')+(s>0?' · left':' · right'),
  'skin',front?'frontLight':'rearLight',
  front?(bk?'Mazdaspeed3 tab and bolt shown at the inner edge.':''):
   'Two housings share this selection. See the separate inboard rear lamp procedure in the manual.',
  {drawingRows:front?(bk?[4,8,9]:[4]):[3]})
 const at=(x,y,d)=>end(dir,x*s,y,d)
 // Upper/lower edges are measured in normalized half-widths in front elevation.
 const outline=front?bk?
  [[.532,5.16,5.223],[.566,5.181,5.84],[.629,5.245,6.454],[.776,5.447,6.842],[.898,5.603,7.098],[.968,5.87,7.125],[.994,6.532,6.799],[.997,6.658,6.682]]:
  [[.488,5.311,5.415],[.535,5.291,6.039],[.629,5.301,6.733],[.772,5.339,6.736],[.912,5.423,6.695],[.974,5.786,6.552],[.996,6.141,6.206]]:
  bk?[[.438,6.954,7.072],[.472,6.958,7.876],[.555,6.998,8.72],[.731,7.072,8.849],[.893,7.19,8.884],[.971,7.525,8.78],[.996,8.212,8.583],[.999,8.471,8.488]]:
  [[.397,6.93,7.044],[.428,6.918,7.979],[.517,6.938,8.571],[.695,6.964,8.647],[.866,7.002,8.609],[.956,7.173,8.507],[.987,7.526,8.342],[.999,7.957,8.04]]
 const lower=curve(...outline.map(([x,y])=>[x,y])),upper=curve(...outline.map(([x,,y])=>[x,y]))
 const span=u=>mix(outline[0][0],outline.at(-1)[0],1-(1-u)**1.68)
 const local=(x,v,d=.0)=>{
  return at(x,mix(lower(x),upper(x),v),d)
 }
 const project=(u,v,d=.0)=>local(span(u),v,d)
 const housing=front?bk?bowl:smoke:bk?smoke:metalDark
 // The rear lamp is serviced in two pieces. BK 1088218696 and
 // 1088225127, GG 770757445 and 770786954. Keep one selectable side,
 // but give each housing its own bezel, wall, lip and clear cover.
 const split=v=>bk?.673+.015*v:.675+.044*v
 for(const half of front?['front']:['inner','outer']){
  const inner=half==='inner'
  const face=(u,v,d)=>{
   if(front)return project(u,v,d)
   const x=inner?mix(span(0),split(v)-.004,u):
    mix(split(v)+.004,span(1),1-(1-u)**1.68)
   return local(x,v,d)
  }
  const steps=front?70:inner?32:52
  grid(housing,steps,16,(u,v)=>face(u,v,.036+.017*sin(pi*u)*sin(pi*v)))
  if(front)surround(absDark,face,.043,.041)
  else for(const k of [0,1]){
   path(absDark,t=>face(t,k,.041),.043,steps)
   const joint=k===(inner?1:0)
   path(absDark,t=>face(k,t,.041),joint?.018:.043,18)
   if(joint){
    grid(smoke,18,4,(u,v)=>face(k,u,.044+.081*v))
    path(seam,t=>face(k,t,.124),.016,22)
   }
  }
  for(const k of [0,1]){
   grid(bowl,52,4,(u,v)=>face(u,k,.027+v*.078))
   grid(bowl,14,4,(u,v)=>face(k,u,.027+v*.078))
  }
  grid(front&&bk?chrome:steel,56,5,(u,v)=>face(u,.907+v*.077,.071+.045*v))
  grid(front?metalDark:silver,56,4,(u,v)=>face(u,.026+.186*v,.119-.06*v))
  path(front?black:chrome,u=>face(u,.04,.116),.018,50)
  path(chrome,u=>face(u,.944,.097),.014,48)
  grid(lens,front?64:steps,18,(u,v)=>face(u,v,.124+.141*sin(v*pi)**.66*sin(u*pi)**.4))
 }
 if(front){
  if(bk){
   // Mazdaspeed3 front combination lamp, 1062146796 items 8 and 9.
   // Folded inner tab with washer and bolt. Mounting dimensions estimated.
   const [x,y,z]=local(.579,.947,.029)
   box(smoke,[x,y,z-.113],[.211,.054,.289],.019)
   box(smoke,[x,y-.069,z-.014],[.203,.169,.055],.019)
   cyl(steel,[x,y+.031,z-.148],.087,.022,'y')
   cyl(alloy,[x,y+.068,z-.148],.061,.062,'y',6)
   optic(at,.65,5.87,.51,'reflector',1.04)
   optic(at,.79,6.14,.587,'beam',.945)
   optic(at,.916,6.339,.442,'turn',.852)
  }else{
   // GG, inboard to outboard, main reflector, position, indicator, dipped.
   optic(at,.619,6.003,.583,'reflector',1.051)
   optic(at,.734,6.056,.328,'clear',.971)
   optic(at,.821,6.05,.361,'turn',.86)
   optic(at,.914,6.031,.519,'beam',.794)
  }
 }else{
  if(bk){
   // Clear European hatch lights with one coloured rear fog insert.
   optic(at,.561,7.839,.622,s<0?'red':'clear',1.018)
   optic(at,.753,7.691,.497,'turn',.978)
   optic(at,.873,8.06,.649,'clear',.86)
   path(chrome,t=>project(.618+t*.211,.219+.153*t,.109),.029)
  }else{
   // Two lamps in the lid and a swept outboard combination lamp.
   optic(at,.506,7.789,.714,'red',.839)
   optic(at,.612,7.659,.487,'clear',.882)
   optic(at,.762,7.642,.502,'turn',.859)
   optic(at,.891,7.818,.755,'red',.952)
   grid(bowl,16,4,(u,v)=>project(.798+.19*u,.104+.325*v,.076))
  }
 }
 // Body-side seam runs into the outboard lamp seal.
 const jointX=span((front?(bk?24:25):(bk?26:27))/28)
 bumperJoint(g,dir,s,jointX,lower(jointX))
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
// A neutral display plate identifies the car without showing a registration.
const plateEnamel=mat(0xe9edee,.13,.372),band=mat(0x154690,.15,.326)
function plate(g,front,y){
 const dir=front?1:-1,z=g.end(dir,0,y,front?.284:.24)[2]
 const at=(x,h,d)=>[dir*x,y+h,z+dir*d]
 box(black,at(0,0,-.049),[5.294,1.228,.145],.057)
 box(plateEnamel,at(0,0,.039),[5.174,1.117,.062],.024)
 box(band,at(-2.39,0,.083),[.332,1.089,.032],.011)
 relief(absDark,g.bk?'3 MPS':'6 MPS',at(.149,.005,.103),.712,3.314,front?'z':'-z',.022,.061)
 for(const s of S)cyl(steel,at(s*2.055,.051,.099),.041,.034,'z',12)
}
function nose(g){
 const {bk,end,color,piece}=g
 piece('grille','Radiator grille','skin','bumper')
 const bar=(u,v,d=.096)=>{
  const t=u*2-1
  const x=t*(bk?.249+.194*v:.272+.183*v)
  const y=mix((bk?4.89:4.94)+(bk?.431:.197)*t*t,(bk?6.429:6.614)+.012*t*t,v)
  return end(1,x,y,d)
 }
 intake(bar,.057,bk?color:seam)
 for(const e of [0,1]){
  const w=e?1:-1
  grid(color,12,12,(u,v)=>{
   const p=bar(e,v,.112)
   return end(1,w*((bk?.249+.194*v:.272+.183*v)+.119*u),p[1]-.46*u*(1-v),.107*(1-u)**2+.048)
  })
  path(color,v=>bar(e,v,.125),.052)
 }
 if(!bk)for(let j=0;j<17;j++)path(mesh,v=>bar((j+1)/18,v,.062),.014)
 const blade=(u,v,d)=>bar(u,(bk?.372:.45)+v*(bk?.211:.164)+(bk?.079:.067)*abs(u*2-1)**1.432,d+.047*sin(v*pi))
 grid(color,58,8,(u,v)=>blade(u,v,.16))
 path(bk?color:chrome,u=>blade(u,.125,.185),.019)
 path(color,u=>bar(u,0,.12),.058)
 badge(0,bk?5.682:5.797,bar(.5,.52,.268)[2],1.558,1,.227)
 piece('lowerGrille','Lower air intake','skin','bumper')
 const inlet=(u,v,d=.089)=>{
  const t=u*2-1
  const x=t*((bk?.534:.39)+(bk?.077:.107)*v-.021*Math.pow(2*v-1,8))
  return end(1,x,mix((bk?2.005:2.11)+.214*t**4,(bk?4.421:4.622)-.127*t*t,v),d)
 }
 intake(inlet,.065,bk?piano:mesh)
 if(bk){
  honeycomb((u,v,d)=>inlet(u,v*.72,d),32,7)
  grid(absDark,43,11,(u,v)=>inlet(u,.674+.326*v,.092+.072*sin(v*pi)))
  for(let j=0;j<2;j++)path(black,u=>inlet(u,.702+j*.072,.16),.017)
 }else{
  honeycomb(inlet,26,10)
  grid(seal,44,4,(u,v)=>end(1,(2*u-1)*(.642-.108*v),1.69+.226*v,.144))
 }
 path(color,u=>inlet(u,0,.128),.063)
 plate(g,true,bk?3.871:4.197)
 for(const s of S){
  piece('fog'+(s>0?'L':'R'),'Fog lamp and bezel · '+(s>0?'left':'right'),'skin','fogLight',
   bk?'Mazdaspeed3, fourth illustration.':'',{drawingRows:bk?[]:[4]})
  const f=(u,v,d)=>{
   const t=abs(2*v-1)**6
   const x=mix((bk?.625:.524)+(bk?-.028:.058)*v+.018*t,(bk?.928:.953)+.025*v-.043*t,u)
   return end(1,x*s,mix((bk?2.419:2.22)+.101*u+.159*u**5,(bk?3.617:3.736)+.057*u-.211*u**4,v),d)
  }
  // Return the bezel into the bumper so the lamp has a seated rim.
  for(const k of [0,1]){
   grid(black,36,2,(t,v)=>f(t,k,mix(-.012,.064,v)))
   grid(black,18,2,(t,v)=>f(k,t,mix(-.012,.064,v)))
  }
  intake(f,.051)
  grid(bk?color:bowl,30,6,(u,v)=>f(u,.667+v*.244,.114+.021*sin(v*pi)))
  path(color,u=>f(u,0,.144),.052)
  if(bk){
   const slit=(u,v,d=.157)=>f(.089+.81*u,.168+.46*v,d)
   grid(reflector,12,8,slit)
   for(let i=1;i<13;i++)path(i%2?chrome:steel,t=>slit(i/13,t,.185),.022,6)
   surround(black,slit,.032,.182)
  }else{
   // The GG insert has a recessed screen inboard of the round lamp.
   honeycomb((u,v)=>f(.057+.409*u,.095+.458*v,.114),9,4)
   path(mesh,t=>f(.035+.427*t,.601,.127),.025)
   optic((x,y,d)=>end(1,s*x,y,d+.042),.811,3.032,.472,'fog',.906)
   path(piano,t=>end(1,s*(.811+.068*cos(t*tau)),3.032+.59*sin(t*tau),.136),.057)
  }
  piece('bumperF','Front bumper cover','skin','bumper')
  if(bk){
   // Flush washer cover beneath the European headlamp. Wrap the corners
   // with the same surface as the bumper so the outer edge seats too.
   const corner=a=>Math.sign(a)*abs(a)**.39
   const cover=(t,v,d)=>{
    const u=corner(cos(tau*t))*v
    return end(1,s*(.773+.056*u),5.101+.125*corner(sin(tau*t))*v+.058*u,d)
   }
   path(seal,t=>cover(t,1,.01),.012,50)
   grid(color,52,4,(t,v)=>cover(t,v,.03-.017*v**4))
  }else{
   const side=(t,v,d)=>end(1,s*(.946+.035*v*cos(t*tau)),4.68+.167*v*sin(t*tau)+.049*v*cos(t*tau),d)
   grid(amber,36,6,(u,v)=>side(u,v,.083-.046*v*v))
   path(bowl,t=>side(t,1,.035),.014)
   for(const x of [.59,.858])box(absDark,end(1,s*x,5.252,.059),[.115,.154,.148],.036)
  }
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
 const y=bk?8.511:8.79
 badge(0,y,end(-1,0,y,.076)[2],1.073,-1,.129)
 for(const s of S){
  const start=bk?5.62:5.872,top=g.capHeight(R,g.seamU(false,1))
  const lid=bk?
   curve([start,.534],[6.045,.618],[7.03,.673],[8.722,.688],[top,g.seamU(false,1)]):
   curve([start,.479],[6.05,.568],[6.968,.675],[8.645,.719],[top,g.seamU(false,1)])
  path(seam,t=>{const h=mix(start,top,t);return end(-1,s*lid(h),h,.017)},.021,54)
  path(seam,t=>end(-1,s*t*lid(start),start-.038*(1-t*t),.015),.023)
  const mx=bk?.498:.478,my=bk?6.367:6.415
  const text=s>0?(bk?'MAZDA3':'MAZDA6'):'MPS'
  const span=s>0?1.768:1.207
  // Split into letters to follow the curvature of each hatch or boot lid.
  for(let i=0;i<text.length;i++){
   const x=s*mx+span*(.5-(i+.5)/text.length)/8.38
   const pt=end(-1,x,my+.051*(x*s-mx),.062)
   relief(chrome,text[i],pt,.214,.855*span/text.length,'-z',.072,.186)
  }
 }
 if(!bk){
  const edge=(u,v,d)=>end(-1,(u*2-1)*(.338+.071*v),6.181+1.775*v+.041*(u*2-1)**2,d)
  grid(color,38,9,(u,v)=>edge(u,v,.023+.054*v*v))
  surround(steel,edge,.032,.061)
  path(color,t=>edge(t,1,.119),.044)
  plate(g,false,6.998)
 }
 piece('valance','Lower rear valance','skin','backBumper')
 if(bk){
  const f=(u,v,d)=>exhaustRelief(g,(2*u-1)*(.774-.086*v-.032*v**9),mix(1.69,4.919-.047*(2*u-1)**2,v),d)
  intake(f,.056,bowl)
  grid(absDark,58,13,(u,v)=>f(u,.031+.961*v,.087+.061*sin(pi*v)))
  // On the hatch, the dark insert is divided around the low plate.
  // The driver's left opening stops at the single exhaust return.
  for(const s of S){
   const panel=(u,v,d)=>f(.5+s*mix(.224+.033*v,s>0?.293:.414,u),.067+.238*v,d)
   honeycomb((u,v)=>panel(u,v,.192),s>0?4:11,4)
   surround(mesh,panel,.024,.195)
  }
  path(piano,t=>f(.292+.416*t,.426,.166),.039)
  grid(bowl,30,6,(u,v)=>end(-1,(u-.5)*(.092+.082*v),5.312+.245*v,.074-.043*v))
  plate(g,false,4.013)
 }
 for(const s of S){
  piece('valance','Lower rear valance','skin','backBumper')
  if(!bk){
   const f=(u,v,d)=>exhaustRelief(g,s*mix(.209+.091*v,.936-.036*v,u),mix(1.552,3.545-.432*u**5-.472*(1-u)**7,v),d)
   intake(f,.066,bowl)
  }
  const reflex=(u,v,d)=>end(-1,s*mix(bk?.383:.561,bk?.624:.83,u),(bk?4.537:3.141)+.124*(2*v-1)*(1-.57*(2*u-1)**10)-.061*u,d)
  grid(ruby,26,5,(u,v)=>reflex(u,v,.222+.031*sin(pi*v)))
  surround(absDark,reflex,.027,.224)
  path(enamel,t=>reflex(t,.661,.256),.023)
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
  path(f?seal:g.color,t=>face(t,.016,.026),.059,98)
  if(f)path(seam,t=>face(.5+(t-.5)*2*Math.asin(g.seamU(true,1))/pi,1,.008),.019,65)
  if(f)path(g.color,t=>face(t,.077,.019),.046,73)
  for(const s of S)lamps(g,dir,s)
 }
 nose(g)
 stern(g)
}
