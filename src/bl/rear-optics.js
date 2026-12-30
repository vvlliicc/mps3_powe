// Local coordinates are in each body's own lamp surface. Offsets are normal
// to the wrap, not a stack of discs parallel to the number plate.
import {mat,grid,mix,pi,tau,cos,sin} from './kit.js'

const lens=mat(0x6c7780,.32,.063,{name:'Rear lamp cover',transparent:true,opacity:.074,depthWrite:false})
const wall=mat(0x0b0d11,.41,.24,{name:'Rear lamp flange'})
const bed=mat(0x090a0e,.67,.206,{name:'Rear lamp bed'})
const shadow=mat(0x08090c,.32,.27),dark=mat(0x343641,.66,.193)
const lip=mat(0x83858c,.84,.155),mirror=mat(0xdedede,.92,.135)
const lensWhite=mat(0xf0f1ef,.57,.109),glass=mat(0x9ea4ab,.72,.185)
const wine=mat(0x6e0005,.54,.129),cherry=mat(0xbe0010,.49,.121),hot=mat(0xe80b1c,.37,.118)
const copper=mat(0x9a3b0d,.74,.22),orange=mat(0xf58223,.53,.17)
const main=mat(0x141419,.67,.193,{name:'Rear primary seat'})
const satellite=mat(0x111216,.66,.201,{name:'Rear secondary seat'})
const returnRed=mat(0x850611,.48,.174,{name:'Rear side reflector'})

// A separate perimeter return on each half. The case and transparent lens
// use the same samples as its two edges, even at the tapered outer tip.
export function enclosure(f,n,m){
 const depth=.221
 grid(bed,n,m,(u,v)=>f(u,v,.036))
 for(const k of [0,1]){
  grid(wall,n,2,(u,v)=>f(u,k,mix(.036,depth,v)))
  grid(wall,m,2,(u,v)=>f(k,u,mix(.036,depth,v)))
 }
 const bulge=(u,v)=>depth+.034*sin(pi*u)*sin(pi*v)
 grid(lens,n,m,(u,v)=>f(u,v,bulge(u,v)))
 // Narrow rolled borders and a black mask behind the clear cover.
 for(const k of [0,1]){
  grid(dark,n,4,(u,v)=>f(u,mix(k,1-k,.026+.032*v),.066-.018*v))
  grid(lip,n,2,(u,v)=>f(u,mix(k,1-k,.03+.008*v),.07+.006*v))
  grid(shadow,m,2,(u,v)=>f(mix(k,1-k,.012+.018*v),u,.073+.008*v))
 }
}

// A diamond cut changes slope twice per cell. Staggering consecutive
// courses avoids the uninterrupted radial spokes of a lathed reflector.
function facets(draw,p,start,end,depth,relief,colors,rings,segments){
 for(let j=0;j<rings;j++){
  const count=segments[j],off=j%2?.5:0
  for(let i=0;i<count;i++){
   const mat=colors[(i+j*3)%colors.length]
   draw(mat,2,2,(u,v)=>{
    const a=tau*(i+u+off+.25*(v-.5))/count,r=mix(start,end,(j+v)/rings)
    return p(a,r,depth+relief*(u===.5&&v===.5?1:0))
   })
  }
 }
}

// Retain the two depth groups through mesh batching for clearance tests.
const finishes=[new Map(),new Map()]
function opticFinish(m,forward){
 if(m===main||m===satellite)return m
 const group=finishes[Number(forward)]
 if(!group.has(m)){
  const finish=m.clone()
  finish.name=(forward?'Rear secondary ':'Rear primary ')+m.color.getHexString()
  group.set(m,finish)
 }
 return group.get(m)
}

// Secondary cups sit in front of the main cup where their projections
// overlap. Their full depth ranges are disjoint, including the bright rim.
function cup(surface,style,forward=false){
 const amber=style==='indicator',led=style==='hanabi'||style==='bl',
 coloured=style==='ruby'||style==='fog',small=style==='socket'
 const offset=forward?.145:.072,depth=forward?.054:.059
 const draw=(material,...args)=>grid(opticFinish(material,forward),...args)
 const xy=(x,y,d)=>surface(x,y,offset+d*depth)
 const p=(a,r,d)=>xy(cos(a)*r,sin(a)*r,d)
 const ring=(material,a,b,z,h,n=56)=>draw(material,n,1,(u,v)=>p(tau*u,mix(a,b,v),mix(z,h,v)))
 // The broad base also follows the crown of the panel. A triangle fan
 // across the whole diameter cuts into the BL flutes at the shoulder.
 draw(forward?satellite:main,56,8,(u,v)=>p(tau*u,mix(.001,1.014,v),mix(.01,.094,v)))
 ring(dark,.971,1.013,.401,.095)
 ring(mirror,.943,.971,.566,.402)
 ring(lip,.91,.943,.515,.566)
 ring(coloured?wine:mirror,.868,.91,.242,.515)
 if(small){
  ring(shadow,.001,.873,.12,.241)
  ring(glass,.511,.672,.491,.245)
  ring(dark,.31,.511,.391,.491)
  ring(shadow,0,.31,.495,.391)
  return
 }
 if(coloured){
  const colors=[cherry,wine,cherry,hot,cherry,cherry,hot]
  // Follow the curvature of the cup. A single chord from the centre
  // to the rim of the GG reflector passed through its mounting neck.
  draw(wine,56,8,(u,v)=>p(tau*u,.869*v,mix(.143,.241,v)))
  facets(draw,p,.105,.854,.291,.155,colors,9,[9,13,18,23,29,34,40,45,51])
  ring(cherry,0,.106,.549,.292)
  ring(hot,.816,.839,.57,.56)
  ring(wine,.846,.87,.579,.571)
 }else{
  const colors=amber?[glass,mirror,lensWhite,copper,mirror,glass,mirror]:[mirror,lip,glass,lensWhite,mirror,glass,lensWhite]
  const r=led?.524:.869
  facets(draw,p,.193,r,.274,.232,colors,led?3:5,led?[13,17,23]:[14,19,24,30,37])
  ring(amber?copper:dark,.001,.197,.177,.274)
  ring(amber?orange:mirror,.132,.194,.41,.279)
  ring(amber?copper:glass,0,.137,.603,.41)
  if(amber){
   ring(orange,.263,.299,.542,.531)
   ring(copper,.304,.332,.527,.501)
   ring(orange,.0,.122,.684,.541)
  }
  if(led){
   // Clear LED cells with separate recesses and unlit, domed centres.
   const bl=style==='bl',count=bl?18:16
   ring(bl?lip:dark,.524,.869,.259,.235)
   ring(mirror,.524,.571,.313,.621)
   ring(lensWhite,.571,.604,.622,.391)
   ring(mirror,.837,.863,.389,.617)
   for(let i=0;i<count;i++){
    const a=tau*i/count,dx=.72*cos(a),dy=.72*sin(a)
    const bead=(m,r,R,d,e)=>draw(m,10,1,(u,v)=>{
     const t=tau*u+a,k=mix(r,R,v)
     return xy(dx+k*cos(t),dy+k*sin(t),mix(d,e,v))
    })
    bead(bl?mirror:lip,.091,.122,.364,.693)
    bead(bl?dark:glass,.05,.091,.645,.365)
    bead(bl?lensWhite:cherry,.001,.05,.892,.646)
   }
  }
 }
 // A short specular step in the upper rim of the moulded insert.
 draw(lensWhite,19,1,(u,v)=>p(.62+1.592*u,.921+.011*v,.597+.014*v))
}

export function gen1Rear(at,bk,s){
 const optic=(x,y,h,w,kind,forward=false)=>cup((a,b,d)=>at(x+w*a,y+h*b,d),kind,forward)
 if(bk){
  // Continental five-door appearance. The LH red insert is market
  // specific. The US service drawing identifies the separate case only.
  optic(.543,8.054,.575,.069,s>0?'fog':'clear')
  optic(.868,8.275,.666,.076,'hanabi')
  optic(.768,7.93,.534,.057,'indicator',true)
  const prism=(u,v,d)=>at(mix(.935,.988-.006*(v-.6)**2,u),8.153+.488*v+.146*u,d)
  grid(returnRed,18,9,(u,v)=>prism(u,v,.061))
  for(let j=0;j<15;j++)grid(j%3?wine:cherry,2,6,(u,v)=>prism(.04+.91*(j+u)/15,.074+.852*v,.076+.006*sin(pi*u)))
 }else{
  optic(.543,7.956,.709,.082,'ruby')
  optic(.634,7.758,.492,.055,'clear',true)
  optic(.893,7.96,.712,.081,'ruby')
  optic(.793,7.766,.491,.054,'indicator',true)
 }
}

// Different BL optics. The inboard fluting follows the liftgate edge, and
// the outboard red return replaces the silver field before the wing tip.
export function blRear(ta,border,low,high){
 const field=(u,v,d)=>ta(u,.133+.758*v,d)
 const tip=v=>.813-.049*v
 const prisms=(f,n,m)=>{
  for(let j=0;j<n;j++)grid(m[j%m.length],2,9,(u,v)=>f((j+u)/n,v,.064+.009*sin(u*pi)+.006*sin(pi*v)))
 }
 const inside=(u,v,d)=>field(mix(.019+.018*(1-v),border-.014,u),v,d)
 const outside=(u,v,d)=>field(mix(border+.017,tip(v),u),v,d)
 prisms(inside,17,[glass,mirror,mirror,lensWhite,mirror,mirror])
 prisms(outside,15,[lip,glass,glass,mirror,glass])
 for(const f of [inside,outside]){
  for(const v of [0,1])grid(v?dark:shadow,38,3,(u,t)=>f(u,v+(2*v-1)*t*.047,.087))
  for(let j=0;j<4;j++)grid(f===inside?glass:lip,34,1,(u,t)=>f(u,.391+j*.063+.014*t,.089))
 }
 const corner=(u,v,d)=>field(mix(tip(v),.984,u),v,d)
 grid(returnRed,38,18,(u,v)=>corner(u,v,.084))
 for(let j=0;j<24;j++)grid(j%4===0?wine:cherry,2,9,(u,v)=>corner(.027+.94*(u+j)/24,.046+.9*v,.099+.008*sin(u*pi)))
 for(let j=1;j<8;j++)grid(wine,28,1,(u,v)=>corner(.021+.948*u,j/8+.011*v,.116))
 for(const v of [0,1])grid(wine,57,2,(u,t)=>ta(.348+.607*u,mix(v,1-v,.086+.031*t),.102))
 grid(mirror,23,2,(v,u)=>corner(.009*u,v,.131))
 // Centre the cups in the local viewing plane. The liftgate leans and
 // the quarter wraps, so uniform steps in u would shear the LED circle.
 const fit=(u0,v0,angle,r,kind)=>{
  const centre=ta(u0,v0,.176)
  const project=p=>Math.abs(p[0])*cos(angle)+p[2]*sin(angle)
  const x0=project(centre)
  cup((x,y,d)=>{
   const h=centre[1]+y*r
   const coord=u=>ta(u,(h-low(u))/(high(u)-low(u)),d)
   let left=u0-.12,right=u0+.12
   for(let j=0;j<15;j++){
    const t=(left+right)*.5
    if(project(coord(t))<x0+x*r)left=t
    else right=t
   }
   return coord((left+right)*.5)
  },kind,true)
 }
 fit(.236,.547,.19,.177,'socket')
 fit(.443,.512,.28,.599,'bl')
}
