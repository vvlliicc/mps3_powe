import {S,pi,tau,cos,sin,mix,smooth,abs,sample,curve,mat,black,seal,piano,alloy,chrome,steel,amber,seam,grid,line,box,ball,tor,badge,cyl} from '../bl/kit.js'
import {relief} from '../bl/relief.js'
const enamel=mat(0xc50c1b,.37,.18),ruby=mat(0x96000b,.34,.123),stop=mat(0xe91e24,.34,.16)
const reflector=mat(0xc6cbd4,.739,.21),lens=mat(0x9eb8c9,.22,.068,{transparent:true,opacity:.124,depthWrite:false})
const coverSeat=mat(0x232629,.22,.455,{name:'Headlamp flange'})
lens.name='Outer lamp cover'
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
const washerBase=mat(0x101216,.23,.328,{name:'Headlamp washer base'})
const washerJet=mat(0x171b22,.45,.207,{name:'Headlamp washer jet'})
// The perimeter is used twice. Split the painted fascia around the
// aperture and seat the lamp case on those same edges. Each station is
// [fraction of front half-width, lower edge, upper edge] in elevation.
function headOpening(bk){
 const stations=bk?
  [[.487,5.634,5.659],[.544,5.682,6.223],[.607,5.73,6.815],[.672,5.779,7.121],[.788,5.887,7.271],[.898,6.054,7.39],[.955,6.303,7.448],[.981,6.692,7.455],[.996,7.065,7.421],[.9999,7.308,7.344]]:
  [[.478,5.472,5.493],[.519,5.457,6.083],[.593,5.49,6.621],[.672,5.534,6.833],[.793,5.653,7.013],[.89,5.826,7.107],[.956,6.143,7.159],[.987,6.468,7.163],[.998,6.791,7.108],[.9999,6.975,7.003]]
 return {
  span:u=>mix(stations[0][0],stations.at(-1)[0],1-(1-u)**1.68),
  lower:curve(...stations.map(([x,y])=>[x,y])),
  upper:curve(...stations.map(([x,,y])=>[x,y]))
 }
}
// A reflector sits in a barrel behind the cover. Orient it independently
// from the wrap of the fender, otherwise the lenses face sideways.
const tungsten=mat(0xb75e1d,.5,.283),satin=mat(0x939da5,.83,.225)
function frontOptic(at,s,x,y,r,recess,yaw,kind){
 const [cx,,cz]=at(x,y,0),turn=kind==='turn',beam=kind==='beam'
 const point=(u,v,d)=>{
  const dx=r*v*cos(tau*u),dy=r*v*sin(tau*u)
  return [cx+s*(dx*cos(yaw)+d*sin(yaw)),y+dy,cz-recess-dx*sin(yaw)+d*cos(yaw)-(kind==='main'?.187:.084)*dy]
 }
 const ring=(a,b,d,e,m)=>grid(m,56,3,(u,v)=>point(u,mix(a,b,v),mix(d,e,v)))
 ring(1.015,1,kind==='main'?-.155:beam?-.183:-.246,0,smoke)
 ring(1,.924,0,.026,beam?reflector:metalDark)
 ring(.924,.858,.026,.019,turn?satin:metalBright)
 ring(.858,.806,.019,-.044,beam?satin:bowl)
 if(beam){
  ring(.806,.696,-.044,-.086,smoke)
  ring(.696,.594,-.086,.012,metalDark)
  ring(.594,.542,.012,-.022,satin)
  // Secondary rim under the top of the shroud.
  grid(chrome,34,3,(u,v)=>point(.028+.444*u,.744+.042*v,-.049-.012*v))
  grid(blue,54,13,(u,v)=>point(u,.544*v,.105-.127*v*v))
  grid(projector,38,4,(u,v)=>point(.535+.438*u,.268+.219*v,.081-.073*v))
  path(quartz,t=>point(.079+.205*t,.436,.028),.012,18)
  return
 }
 // Segmented bowls with an amber bulb only in the indicator.
 const facets=turn?[bowl,satin,tungsten,metalDark]:[satin,metalBright,silver,reflector]
 for(let k=0;k<24;k++){
  const upper=k<12
  grid(upper?facets[k%4]:turn?[reflector,tungsten,satin][k%3]:k%3?reflector:chrome,3,7,(u,v)=>
   point((k+u)/24,.21+.599*v,-.196+.155*v*v+.013*sin(pi*u)))
 }
 ring(.268,.346,-.152,-.166,turn?tungsten:metalDark)
 grid(turn?amber:kind==='position'?quartz:bowl,28,8,(u,v)=>point(u,.267*v,-.109-.043*v*v))
 if(kind==='main'){
  grid(satin,14,3,(u,v)=>point(.16+.36*u,.26+.09*v,-.122))
  path(silver,t=>point(.85,.23+.51*t,-.119+.032*t),.018,8)
 }
}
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
 const z0=front?axFront:axRear,y0=front?(bk?5.767:5.63):(bk?6.063:6.134)
 const y1=front?(bk?5.726:5.48):(bk?5.55:5.45)
 const z1=(front?0:-A)+dir*Math.sqrt(arch**2-(y1-3.28)**2)
 const flank=t=>side(s,mix(z1,z0,t),mix(y1,y0,front?smooth(t):t*t),bk?.003+.006*smooth(t):.005+.004*smooth(5*t))
 const wrap=(t,y)=>end(dir,s*(1-(1-x)*t*t),y,.009+.032*t**4)
 const run=abs(wrap(.001,y0)[2]-z0)*1000,span=abs(z1-z0)
 const slope=front?0:2*(y0-y1)*run/span
 const corner=t=>wrap(t,mix(y0,height,t*t)+slope*t*(1-t))
 // Keep the interpolating spline's control points equally spaced in Z
 // through the join, including the short return by the GG tail lamp.
 const step=.015,n=Math.ceil(span/step),m=Math.ceil(run/step)
 line(seam,[...sample(n,flank),...sample(m,corner).slice(1)],.017,2*(n+m))
}
function lamps(g,dir,s,opening){
 const {bk,piece,end,color}=g,front=dir===1
 piece((front?'head':'tail')+(s>0?'L':'R'),(front?'Headlamp':'Rear combination lamp')+(s>0?' · left':' · right'),
  'skin',front?'frontLight':'rearLight',
  front?(bk?'Mazdaspeed3 tab and bolt shown at the inner edge.':''):
   'Two housings share this selection. See the separate inboard rear lamp procedure in the manual.',
  {drawingRows:front?(bk?[4,8,9]:[4]):[3]})
 const at=(x,y,d)=>end(dir,x*s,y,d)
 // Upper/lower edges are measured in normalized half-widths in front elevation.
 const outline=bk?[[.427,7.008,7.097],[.459,7.03,8.216],[.513,7.051,8.818],[.601,7.079,8.999],[.731,7.139,9.058],[.896,7.315,9.079],[.968,7.786,9.023],[.996,8.436,8.957],[.999,8.839,8.88]]:
  [[.391,6.908,7.011],[.422,6.892,7.93],[.488,6.922,8.486],[.584,6.953,8.699],[.699,7.002,8.772],[.866,7.113,8.753],[.949,7.375,8.692],[.986,7.702,8.516],[.999,8.105,8.21]]
 const {lower,upper,span}=opening||{
  lower:curve(...outline.map(([x,y])=>[x,y])),upper:curve(...outline.map(([x,,y])=>[x,y])),
  span:u=>mix(outline[0][0],outline.at(-1)[0],1-(1-u)**1.68)
 }
 const local=(x,v,d=.0)=>{
  return at(x,mix(lower(x),upper(x),v),d)
 }
 const project=(u,v,d=.0)=>local(span(u),v,d)
 const housing=front?smoke:bk?smoke:metalDark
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
  // A shallow inner pocket clears the upper tie and the radiator
  // end tank. The outboard barrel has room to extend into the wing.
  const pocket=(u,v)=>{
   const p=face(u,v),x=abs(p[0]),rim=smooth(11*Math.min(u,1-u,v,1-v))
   const inset=face(u,v,-.768*rim)
   const bridge=.79-.307*smooth((x-4.987)/.196)-(bk?.68:.874)*smooth((x-5.473)/.638)
   // The BK high-pressure pipe turns past the lower inboard corner.
   const relief=bk?.244*smooth((6.051-p[1])/.196)*smooth((5.598-x)/.52):0
   const base=g.F-2.337+bridge+relief
   const t=smooth((x-6.007)/.603)
   return [mix(p[0],inset[0],t),p[1],mix(mix(p[2],base,rim),inset[2],t)]
  }
  const rows=front?32:16
  grid(housing,steps,rows,front?pocket:(u,v)=>face(u,v,.036+.017*sin(pi*u)*sin(pi*v)))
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
  // The front return shares the entire edge of the lens, including
  // the two narrow end walls where the surface wraps around the wing.
  for(const k of [0,1]){
   const depth=v=>front?.124*v:.027+v*.078
   grid(front?coverSeat:bowl,front?steps:52,4,(u,v)=>face(u,k,depth(v)))
   grid(front?coverSeat:bowl,front?rows:14,4,(u,v)=>face(k,u,depth(v)))
  }
  grid(front?bowl:steel,56,5,(u,v)=>face(u,.907+v*.077,front?-.193+.283*v:.071+.045*v))
  grid(front?metalDark:silver,56,4,(u,v)=>face(u,(front?.013:.026)+(front?.039:.186)*v,front?.061-.254*v:.119-.06*v))
  path(front?black:chrome,u=>face(u,.04,front?.078:.116),.018,50)
  path(front?silver:chrome,u=>face(u,.944,.097),.014,48)
  grid(lens,steps,front?rows:18,(u,v)=>face(u,v,.124+.141*sin(v*pi)**.66*sin(u*pi)**.4))
 }
 if(front){
  // The ribbed end of the clear lens continues into the side return.
  // Keep the ribs behind the cover and forward of the black backing.
  for(let j=0;j<15;j++){
   const a=.949+.00297*j
   grid(j%4===1?silver:metalDark,2,8,(u,v)=>
    local(a+.00151*u+.003*v,.162+.618*v,.033+.021*sin(pi*u)))
  }
  if(bk){
   // Mazdaspeed3 front combination lamp, 1062146796 items 8 and 9.
   // Folded inner tab with washer and bolt. Mounting dimensions estimated.
   const [x,y,z]=local(.579,.947,.029)
   box(smoke,[x,y,z-.113],[.211,.054,.289],.019)
   box(smoke,[x,y-.069,z-.014],[.203,.169,.055],.019)
   cyl(steel,[x,y+.031,z-.148],.087,.022,'y')
   cyl(alloy,[x,y+.068,z-.148],.061,.062,'y',6)
   frontOptic(at,s,.647,6.393,.554,.111,.259,'main')
   frontOptic(at,s,.788,6.575,.599,.374,.218,'beam')
   frontOptic(at,s,.907,6.739,.448,.519,.375,'turn')
   path(satin,t=>project(.035+.708*t,.047+.011*t,.084),.014)
  }else{
   // GG, inboard to outboard, main reflector, position, indicator, dipped.
   frontOptic(at,s,.62,6.093,.535,.13,.25,'main')
   frontOptic(at,s,.728,6.221,.344,.318,.178,'position')
   frontOptic(at,s,.811,6.289,.335,.367,.25,'turn')
   frontOptic(at,s,.896,6.564,.471,.612,.231,'beam')
  }
 }else{
  if(bk){
   // Clear European hatch lights with one coloured rear fog insert.
   optic(at,.564,7.991,.686,s<0?'red':'clear',1.018)
   optic(at,.76,7.884,.574,'turn',.959)
   optic(at,.875,8.242,.671,'clear',.848)
   path(chrome,t=>project(.618+t*.211,.219+.153*t,.109),.029)
  }else{
   // Two lamps in the lid and a swept outboard combination lamp.
   optic(at,.527,7.846,.743,'red',.955)
   optic(at,.611,7.642,.503,'clear',.891)
   optic(at,.775,7.713,.533,'turn',.894)
   optic(at,.866,7.924,.765,'red',.938)
   grid(bowl,16,4,(u,v)=>project(.798+.19*u,.104+.325*v,.076))
  }
 }
 // Body-side seam runs into the outboard lamp seal.
 const jointX=span((front?(bk?23:25):(bk?24:25))/28)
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
 if(front)grid(black,40,16,(u,v)=>{
  const x=(u-.5)*4.67,h=(v-.5)*.988
  return [x,y+h,g.end(1,x/8.34,y+h,.116)[2]]
 })
 if(front)for(const s of S){
  const p=g.end(1,.19*s,y,.106)
  box(black,[p[0],y,(p[2]+z-.104)/2],[.234,.834,z-.104-p[2]],.024)
 }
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
  const x=t*(bk?.24+.176*v:.304+.158*v)
  const y=mix((bk?5.463:5.234)+(bk?.391:.214)*t*t,g.noseTop(abs(x))-.084,v)
  return end(1,x,y,d)
 }
 intake(bar,bk?.033:.057,bk?black:seam)
 for(const e of [0,1]){
  const w=e?1:-1
  grid(color,bk?22:12,bk?20:12,(u,v)=>{
   const p=bar(e,v,.112)
   if(bk)return end(1,w*(.24+.176*v+(.154-.036*v)*u),p[1]-.872*u*(1-v),.115*(1-u)**2+.012)
   return end(1,w*(.304+.158*v+.097*u),p[1]-.526*u*(1-v)-.076*u*v,.113*(1-u)**2+.009)
  })
  path(color,v=>bar(e,v,.125),.052)
 }
 if(!bk)for(let j=0;j<24;j++)path(black,v=>bar((j+1)/25,v,.062),.019)
 const blade=(u,v,d)=>bar(u,(bk?.407:.462)+v*(bk?.211:.16)+(bk?.062:.067)*abs(u*2-1)**1.432,d+.047*sin(v*pi))
 grid(color,58,8,(u,v)=>blade(u,v,.16))
 path(bk?color:chrome,u=>blade(u,.125,.185),.019)
 path(color,u=>bar(u,0,.12),bk?.029:.058)
 const tilt=bk?.434:.513,centre=bk?6.209:5.963
 const boss=bar(.5,.52,.19)
 cyl(piano,[0,centre,boss[2]],.414,.186,[pi/2-Math.atan(tilt),0,0],36)
 badge(0,centre,boss[2]+.083,bk?1.523:1.551,1,tilt)
 piece('lowerGrille','Lower air intake','skin','bumper')
 const inlet=(u,v,d=.089)=>{
  const t=u*2-1
  const x=t*((bk?.494:.408)+(bk?.052:.092)*v-(bk?.013:.031)*Math.pow(2*v-1,8))
  return end(1,x,mix((bk?2.208:2.547)+(bk?.04:.075)*t**4,(bk?4.728:4.811)-(bk?.047:.096)*t*t,v),d)
 }
 intake(inlet,.065,bk?piano:mesh)
 // Seat the insert against the bumper under the lower rolled edge.
 if(bk)grid(seal,56,3,(u,v)=>inlet(u,.018,mix(-.034,.064,v)))
 if(bk){
  honeycomb((u,v,d)=>inlet(u,v*.598,d),24,5)
  const graphite=mat(0x434348,.185,.446)
  grid(graphite,56,14,(u,v)=>inlet(u,.584+.416*v,.103+.089*sin(v*pi)))
  for(let j=0;j<4;j++)path(black,u=>inlet(u,.607+j*.05,.192),.012)
 }else{
  honeycomb(inlet,19,7)
  // A separate black central skirt sits below the painted crossbar.
  const chin=(u,v)=>end(1,(2*u-1)*(.727-.091*v),1.541+.594*v-.059*(2*u-1)**4,.102+.052*v)
  grid(seal,68,8,chin)
  path(piano,u=>chin(u,1),.036)
 }
 path(color,u=>inlet(u,0,.128),.063)
 plate(g,true,bk?4.151:4.534)
 for(const s of S){
  piece('fog'+(s>0?'L':'R'),'Fog lamp and bezel · '+(s>0?'left':'right'),'skin','fogLight',
   bk?'Mazdaspeed3, fourth illustration.':'',{drawingRows:bk?[]:[4]})
  const f=(u,v,d)=>{
   const t=abs(2*v-1)**6
   const x=mix((bk?.606:.556)+(bk?-.012:.051)*v+.017*t,(bk?.886:.888)+(bk?.073:.053)*v-.033*t,u)
   return end(1,x*s,mix((bk?2.51:2.518)+.057*u+(bk?.206:.084)*u**5,(bk?3.868:4.121)+.046*u-(bk?.048:.061)*u**4,v),d)
  }
  // Return the bezel into the bumper so the lamp has a seated rim.
  for(const k of [0,1]){
   grid(black,36,2,(t,v)=>f(t,k,mix(-.012,.064,v)))
   grid(black,18,2,(t,v)=>f(k,t,mix(-.012,.064,v)))
  }
  intake(f,.051)
  if(!bk)grid(bowl,30,6,(u,v)=>f(u,.667+v*.244,.114+.021*sin(v*pi)))
  path(color,u=>f(u,0,bk?.084:.144),.052)
  if(bk){
   // The inner red return runs around three sides of the lens. The
   // opening in the lower apron wraps into the side crease above it.
   const slit=(u,v,d=.119)=>f(.06+(.749+.049*v)*u,.219+.419*v+.062*u**4,d)
   const rim=(u,v,d)=>slit(u*1.09-.041,v*1.367-.171,d)
   grid(color,36,9,(u,v)=>rim(u,v,.093))
   grid(reflector,24,10,(u,v)=>slit(u,v,.123+.037*sin(pi*u)*sin(pi*v)))
   // Stagger alternate prismatic rows below the top edge of the lens.
   for(let j=0;j<3;j++)for(let i=0;i<18;i++)
    grid([silver,metalBright,steel,chrome][(i+3*j)%4],4,4,(u,v)=>
     slit((i+u)/18,(j+v)/3,.145+.019*sin(pi*u)+.013*sin(pi*v)))
   surround(black,slit,.028,.165)
   surround(color,rim,.048,.127)
   path(quartz,t=>slit(t,.761,.193),.008)
   piece('bumperF','Front bumper cover','skin','bumper')
   const valance=(u,v)=>{
    const x=.999*u
    const level=1.707+.127*smooth((.643-x)/.196)
    const y=mix(level,2.061+.193*x*x+.522*smooth((x-.759)/.211),v)
    return end(1,s*x,y,(.083+.063*sin(pi*v))*(1-smooth((x-.932)/.066)))
   }
   grid(color,78,12,valance)
   path(black,t=>valance(t,.012),.032,65)
   path(color,t=>valance(t,.979),.039,65)
   if(s>0)path(seal,t=>end(1,.621+.032*cos(t*tau),4.429+.266*sin(t*tau),.008),.009,32)
  }else{
   // The GG insert has a recessed screen inboard of the round lamp.
   honeycomb((u,v)=>f(.057+.409*u,.095+.458*v,.114),9,4)
   path(mesh,t=>f(.035+.427*t,.601,.127),.025)
   optic((x,y,d)=>end(1,s*x,y,d+.042),.809,3.302,.49,'fog',.829)
   path(piano,t=>end(1,s*(.809+.059*cos(t*tau)),3.302+.589*sin(t*tau),.136),.057)
  }
  piece('bumperF','Front bumper cover','skin','bumper')
  if(bk){
   // Flush washer cover beneath the European headlamp. Wrap the corners
   // with the same surface as the bumper so the outer edge seats too.
   const corner=a=>Math.sign(a)*abs(a)**.39
   const cover=(t,v,d)=>{
    const u=corner(cos(tau*t))*v
    return end(1,s*(.767+.056*u),5.364+.137*corner(sin(tau*t))*v+.058*u,d)
   }
   path(seal,t=>cover(t,1,.01),.012,50)
   grid(color,52,4,(t,v)=>cover(t,v,.03-.017*v**4))
  }else{
   const side=(t,v,d)=>end(1,s*(.96+.031*v*cos(t*tau)),5.209+.146*v*sin(t*tau)-.063*v*cos(t*tau),d)
   grid(amber,36,6,(u,v)=>side(u,v,.083-.046*v*v))
   path(bowl,t=>side(t,1,.035),.014)
   // Seat the washer bases in the bumper below the lower lamp seal.
   const opening=headOpening(false)
   for(const x of [.59,.858]){
    const y=opening.lower(x)-.194
    const p=end(1,s*x,y,.079)
    ball(washerBase,p,[.071,.124,.103])
    ball(washerJet,end(1,s*x,y+.018,.149),[.069,.083,.072])
   }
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
  path(seam,t=>{const h=mix(start,top-.047,t);return end(-1,s*lid(h),h,.017)},.021,54)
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
  const moulding=mat(0x272a2e,.102,.512)
  // Split the moulding with a shallow step above the honeycomb.
  grid(moulding,96,31,(u,v)=>{
   const shoulder=smooth((v-.29)/.072)*smooth((abs(u-.5)-.189)/.106)
   return f(u,.031+.961*v,.087+.061*sin(pi*v)+.083*shoulder)
  })
  // Wrap a rounded trapezoidal recess around the flat plate. Its inner
  // wall is normal to the plate while the outer lip follows the valance.
  const plane=end(-1,0,4.013,.24)[2]
  const bevel=(t,v)=>{
   const round=x=>Math.sign(x)*abs(x)**.336
   const a=round(cos(t*tau)),b=round(sin(t*tau))
   const x=(2.806+.063*b+.183*v)*a,h=4.013+(.701+v*.119)*b
   return [x,h,mix(plane-.014,plane-.114-.114*(1-b)*.5,v)+.021*abs(a)]
  }
  grid(black,88,5,bevel)
  path(bowl,t=>bevel(t,1),.047,84)
  grid(moulding,88,6,(t,v)=>{
   const [x,h,z]=bevel(t,1)
   const q=end(-1,x/8.11,h,.115)
   return [x+.132*v*x/3,h+(h-4.013)*.043*v,mix(z,q[2],v)]
  })
  // On the hatch, the dark insert is divided around the low plate.
  // The driver's left opening stops at the single exhaust return.
  for(const s of S){
   const panel=(u,v,d)=>f(.5+s*mix(.224+.033*v,s>0?.293:.414,u),.067+.238*v,d)
   honeycomb((u,v)=>panel(u,v,.192),s>0?4:11,4)
   surround(mesh,panel,.024,.195)
  }
  path(piano,t=>f(.274+.452*t,.38,.198),.031)
  grid(bowl,30,6,(u,v)=>end(-1,(u-.5)*(.092+.082*v),5.312+.245*v,.074-.043*v))
  plate(g,false,4.013)
 }
 for(const s of S){
  piece('valance','Lower rear valance','skin','backBumper')
  if(!bk){
   const f=(u,v,d)=>exhaustRelief(g,s*mix(.158+.086*v,.913-.018*v-.047*(2*v-1)**6,u),mix(1.585+.385*u**4,3.519-.256*u**6-.416*(1-u)**7,v),d)
   intake(f,.066,bowl)
  }
  const reflex=(u,v,d)=>end(-1,s*mix(bk?.383:.561,bk?.624:.83,u),(bk?4.537:3.141)+.124*(2*v-1)*(1-.57*(2*u-1)**10)-.061*u,d)
  grid(ruby,26,5,(u,v)=>reflex(u,v,(bk?.268:.222)+.031*sin(pi*v)))
  surround(absDark,reflex,.027,bk?.263:.224)
  path(enamel,t=>reflex(t,.661,bk?.296:.256),.023)
  if(bk&&s===-1)continue
  const x=s*(bk?5.017:5.191),y=bk?2.321:2.17
  const z=end(-1,x/8.3,y,.145)[2]
  // A return flange, open through the middle, replaces the solid recess.
  grid(black,48,4,(t,v)=>[x+(bk?.797:.986)*cos(t*tau),y+.666*sin(t*tau),z+.037+v*(bk?.215:.174)])
  piece(s>0?'exitL':'exitR',s>0?'Left exhaust finisher':'Right exhaust finisher','exhaust','exhaust','Outlet trim at the rear valance.',{inlet:[x,y,z]})
  const oval=(t,d,r)=>[x+(bk?.582:.785)*r*cos(t*tau),y+.467*r*sin(t*tau),z-d]
  // Form the inlet collar down to the round tailpipe before flaring to the oval.
  grid(steel,48,8,(t,v)=>[x+mix(.325,bk?.582:.785,v)*cos(t*tau),y+mix(.325,.467,v)*sin(t*tau),z+.115*(1-v)])
  // Keep the inlet and pipe joint fixed. A short rolled lip surrounds
  // the dark inner wall, so the finishers read as hollow in profile.
  const length=bk?.177:.121
  grid(bowl,48,5,(t,v)=>oval(t,length*v,1))
  path(steel,t=>oval(t,length,1),bk?.026:.033,50)
  path(chrome,t=>oval(t,length+.022,1),.012,50)
  grid(absDark,48,5,(t,v)=>oval(t,length*v,.945))
  grid(seam,48,8,(t,v)=>{
   const [px,py]=oval(t,0,.945)
   return [mix(px,x+.307*cos(t*tau),v),mix(py,y+.307*sin(t*tau),v),z+.115*v]
  })
  grid(steel,48,1,(t,v)=>oval(t,length,mix(.945,1,v)))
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
  const opening=f?headOpening(g.bk):null
  if(f){
   const {span,lower,upper}=opening
   const strip=(s,x,bottom,top,cols,rows)=>grid(g.color,cols,rows,(u,v)=>{
    const a=x(u)
    return g.end(1,s*a,mix(bottom(a),top(a),v))
   })
   const sill=()=>g.sill,lid=a=>g.capHeight(g.F,a)
   for(const s of S){
    strip(s,t=>span(0)*t,sill,lid,49,72)
    strip(s,span,sill,lower,70,62)
    strip(s,span,upper,lid,70,12)
    strip(s,t=>1-(1-span(1))*(1-t)**2,sill,lid,4,72)
   }
  }else grid(g.color,g.bk?204:182,g.bk?74:61,face)
  path(f?seal:g.color,t=>face(t,.016,.026),.059,98)
  if(f)path(seam,t=>face(.5+(t-.5)*2*Math.asin(g.seamU(true,1))/pi,1,.008),.019,65)
  if(f&&!g.bk)path(g.color,t=>face(t,.069,.014),.039,91)
  for(const s of S)lamps(g,dir,s,opening)
 }
 nose(g)
 stern(g)
}
