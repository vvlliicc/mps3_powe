// BL five-door, LHD, tank without a fluid-level switch. ESI 09-19.
// The divisions and connection order follow the drawings. Bend stations,
// rubber dimensions, jet angles and clip coordinates are reconstructed.
import {T,V,parts,part,put,mat,box,cyl,tor,rod,line,steel,seal,black,ivory,plastic,alloy} from './kit.js'
import {mazda} from './bodybook.js'
import {washerCowlSeat} from './skin.js'
const add=(p,x=0,y=0,z=0)=>[p[0]+x,p[1]+y,p[2]+z]
const reference=n=>mazda+'esicont/srvc/html/id0919008'+n+'.html'
const rubber=mat(0x24282b,.05,.62),clip=mat(0x575e67,.34,.46),milk=mat(0xb4c6c5,.04,.45)
const collar=(a,b,r,m=clip)=>rod(m,a,b,r,16)
function item(id,title,sheet,text,file='base'){
 part(id,title,text+' Estimated installation.',file,{doc:reference(sheet)})
}
const outlets={washFB:'hose B',washRB:'hose B along the headliner',washRC:'hose C on the liftgate'}
function tube(id,name,sheet,from,to,path,ties=[],file='base'){
 item(id,name,sheet,parts[from].name+' → '+(outlets[to]||parts[to].name)+'.',file)
 parts[id].connects=[from,to]
 const curve=new T.CatmullRomCurve3(path.map(V),false,'catmullrom',.43)
 line(rubber,path,.034,path.length*12,false,10)
 for(const t of ties){
  const a=curve.getPointAt(t),b=curve.getTangentAt(t)
  const at=n=>a.clone().addScaledVector(b,n).toArray()
  collar(at(-.045),at(.045),.048,clip)
  collar(at(-.023),at(.023),.052,black)
 }
}
// A joint pipe bridges each pair of directly joined hose ends. The
// valve bodies already carry the two nipples at the remaining splits.
function joint(p,d){
 const axis=V(d).normalize(),at=t=>V(p).addScaledVector(axis,t).toArray()
 collar(at(-.079),at(.079),.046,milk)
 collar(at(-.018),at(.018),.056,clip)
}
function valve(id,name,sheet,x,y,z,file){
 item(id,name,sheet,'One-way valve before the outlet.',file)
 cyl(milk,[x,y,z],.063,.175,'x',18)
 cyl(black,[x+.026,y,z],.069,.033,'x',18)
 for(const d of [-1,1])cyl(milk,[x+d*.104,y,z],.037,.089,'x',14)
}
// am3zzw00011656. The outboard pump pad and the lower front ear
// project beyond the upper shoulder. Section sizes and the rolled bead
// are estimates. Reservoir capacity is unverified.
export function washerBottle(jug,neck){
 const rows=[
  // height, edge inset, front lip, front inboard setback, rear, radius
  [2.844,.145,5.581,.216,4.314,.167],
  [2.866,.079,5.654,.227,4.243,.191],
  [2.944,.022,5.739,.245,4.188,.217],
  [3.074,0,5.786,.266,4.166,.226],
  [4.168,0,5.807,.265,4.166,.237],
  [4.193,-.021,5.828,.265,4.145,.237],
  [4.231,-.021,5.828,.265,4.145,.237],
  [4.257,0,5.807,.265,4.166,.237],
  [4.687,0,5.807,.265,4.166,.223],
  [4.765,0,5.769,.265,4.166,.207],
  [4.844,0,5.586,.201,4.166,.205],
  [4.916,0,5.265,.091,4.166,.183],
  [4.998,0,5.156,.049,4.166,.174],
  [5.241,.012,5.125,.049,4.189,.175],
  [5.318,.119,5.087,.05,4.239,.157],
  [5.362,.162,4.992,.048,4.319,.141],
  [5.378,.208,4.94,.043,4.364,.129]
 ]
 const xyz=[],uv=[],ix=[],n=48
 for(const [row,[y,i,z,d,back,r]] of rows.entries()){
  for(let j=0;j<n;j++){
   const q=Math.floor(j/12),a=(q+j%12/11)*Math.PI/2
   const x=(q===0||q===3?-5.725-i-r:-6.721+i+r)+r*Math.cos(a)
   const step=Math.min(1,Math.max(0,(x+6.351)/.196))
   const front=z-d*step*step*(3-2*step)
   xyz.push(x,y,(q<2?front-r:back+r)+r*Math.sin(a))
   uv.push(j/n,row/(rows.length-1))
   const a0=row*n+j,b0=row*n+(j+1)%n
   if(row)ix.push(a0-n,a0,b0,b0,b0-n,a0-n)
  }
 }
 for(const [y,z,ring,top] of [[2.844,4.755,0,false],[5.378,4.66,rows.length-1,true]]){
  const hub=xyz.length/3
  xyz.push(-6.223,y,z);uv.push(.5,.5)
  for(let j=0;j<n;j++){
   const a=ring*n+j,b=ring*n+(j+1)%n
   ix.push(hub,top?b:a,top?a:b)
  }
 }
 const body=new T.BufferGeometry()
 body.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 body.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 body.setIndex(ix)
 body.computeVertexNormals()
 put(jug,body)
 const path=[[-5.957,5.007,4.41],[-5.85,5.507,3.975],[-5.837,5.953,3.821],
  [-5.851,6.313,3.875],[-5.868,6.799,3.862],[-5.862,7.409,3.891]]
 const c=new T.CatmullRomCurve3(path.map(V),false,'catmullrom',.37)
 put(neck,new T.TubeGeometry(c,40,.159,24,false))
}
export const washerPins=[[-7.246,3.967,4.654],[-7.246,3.967,4.732]]
export function washerAssembly(){
 // am3zzw00011656, tank without level switch. The leaders show bolt 5
 // from above at the neck and from the side at the lower front ear.
 parts.washer.doc=reference('01700')
 parts.washer.does='Five-door tank without level sensor or headlamp cleaner. One nut on an outboard stud and two bolts. The shoulder clears the right apron. Moulding and mounting points are estimated.'
 part('washer')
 const fastener=(p,axis,stud=false)=>{
  const at=d=>axis==='x'?add(p,-d):add(p,0,d)
  cyl(steel,at(.054),.088,.029,axis)
  cyl(alloy,at(.088),.061,.052,axis,6)
  if(stud){
   rod(steel,at(-.166),at(.157),.031,18)
   for(const t of [.121,.135,.149])cyl(alloy,at(t),.034,.006,axis,18)
  }else rod(steel,at(-.161),at(.069),.031,18)
 }
 box(milk,[-5.977,6.038,4.309],[.311,.093,.536],.031)
 box(milk,[-5.889,5.654,4.51],[.146,.782,.117],.026)
 fastener([-5.977,6.038,4.331],'y')
 box(milk,[-6.693,5.318,4.481],[.091,.479,.279],.032)
 fastener([-6.693,5.419,4.481],'x',true)
 box(milk,[-6.39,4.612,6.004],[.092,.321,.636],.028)
 fastener([-6.39,4.612,6.163],'x')
 // Separate pierced lug beneath the motor. No bolt is called out here.
 const lug=new T.Shape(),hole=new T.Path()
 lug.moveTo(-.18,.324)
 lug.lineTo(.18,.324)
 lug.lineTo(.097,-.03)
 lug.quadraticCurveTo(0,-.179,-.097,-.03)
 lug.closePath()
 hole.absarc(0,.012,.047,0,2*Math.PI,true)
 lug.holes.push(hole)
 const plate=new T.ExtrudeGeometry(lug,{depth:.05,bevelThickness:.009,bevelSize:.009,bevelSegments:2,curveSegments:12})
 put(milk,plate,[-6.404,2.755,4.766],[0,Math.PI/2,0])
 item('washStay','Washer tank hook','01700','Hook 6 at the power steering sub-tank.')
 box(milk,[-5.807,6.425,4.065],[.478,.098,.232],.03)
 box(milk,[-5.718,6.487,4.116],[.082,.198,.192],.016)
 box(black,[-5.681,6.532,4.116],[.194,.079,.128],.016)
 // am3uuw00003027. Service from the RH wheel housing.
 item('washSeal','Pump grommet','05000','Seal 5 between pump and washer reservoir.')
 const x=-6.721,y=3.418,z=4.765
 tor(seal,[x,y,z],.119,.036,'x',32,10)
 tor(rubber,[x-.037,y,z],.107,.025,'x',32,10)
 item('washPump','Reversible washer motor','05100','5HB. A positive drives the front jets. B positive drives the rear jet. See 0919-203.')
 cyl(black,[x-.173,y,z],.089,.321,'x',24)
 cyl(plastic,[x-.306,y,z],.14,.368,'x',28)
 for(const i of [.128,.188,.419,.467])cyl(seal,[x-i,y,z],.154,.028,'x')
 cyl(black,[x-.536,y,z],.184,.147,'x',28)
 cyl(clip,[x-.612,y,z],.139,.033,'x')
 cyl(seal,[x-.63,y,z],.091,.026,'x')
 box(black,[-7.246,3.65,4.693],[.184,.26,.192],.04)
 for(const [a,,c] of washerPins)cyl(alloy,[a,3.816,c],.017,.138)
 const fp=[-7.249,3.491,4.466],rp=[-7.249,3.521,5.062]
 for(const [a,b,c] of [fp,rp]){
  const dir=Math.sign(c-z)
  cyl(black,[a,b,c-dir*.088],.054,.196,'z',16)
  cyl(clip,[a,b,c-dir*.024],.057,.043,'z',16)
 }
 item('washPlug','Washer motor plug · 0919-203','05000','Two-way lock. Harness face B and A. Refer to the market wiring book.')
 box(plastic,[-7.246,3.858,4.693],[.199,.17,.217],.027)
 box(clip,[-7.346,3.861,4.693],[.046,.109,.106],.011)
 for(const [a,b,c] of washerPins){
  cyl(black,[a,b-.016,c],.032,.066)
  tor(alloy,[a,b,c],.021,.006,'y',16,6)
 }
 // am3zzw00011339/40. Front A ends below the RH cowl. B to valve,
 // C to RH twin-nipple jet, then D to LH jet.
 const a=[-6.27,8.937,-4.18]
 const side=(u,tag)=>{
  const p=washerCowlSeat(u)
  item('washJet'+tag,'Windscreen nozzle · '+(u<0?'right':'left'),'02000','Snap-in cowl nozzle with lower hose seat.','body')
  box(black,add(p,0,.026),[.202,.101,.199],.044)
  box(seal,add(p,0,.046,-.099),[.114,.026,.025],.009)
  cyl(black,add(p,0,-.089),.054,.203)
  for(const s of [-1,1])box(clip,add(p,.062*s,-.06),[.035,.087,.059],.009,[0,0,s*.29])
  const end=add(p,0,-.159)
  // am3uuw00004520. The terminal LH nozzle takes D from below.
  if(tag==='R')cyl(black,end,.04,.189,'x',14)
  else cyl(black,add(end,0,-.047),.04,.125,'y',14)
  return end
 }
 const jr=side(-.398,'R'),jl=side(.417,'L')
 tube('washFA','Windscreen hose A','02100','washPump','washFB',[fp,[-7.249,3.491,4.372],[-7.126,3.777,4.215],[-6.983,4.265,4.211],[-6.985,5.358,4.139],[-7.332,6.16,3.784],[-7.68,6.866,3.036],[-7.845,7.64,1.44],[-7.846,8.007,-.969],[-7.487,8.469,-3.024],[-6.854,8.773,-3.847],a],[.166,.53,.813])
 joint(a,[1,.275,0])
 const v=[-5.795,9.132,-4.186]
 valve('washFV','Windscreen check valve','02100',...v,'base')
 tube('washFB','Windscreen hose B','02100','washFA','washFV',[a,[-6.133,8.978,-4.18],[-6.028,9.117,-4.186],add(v,-.115)],[.14])
 tube('washFC','Windscreen hose C','02100','washFV','washJetR',[add(v,.115),[-5.26,9.205,-4.132],[-4.39,9.27,-4.024],add(jr,-.35),add(jr,-.057)],[.36,.77])
 tube('washFD','Windscreen hose D','02100','washJetR','washJetL',[add(jr,.057),add(jr,.34),[0,9.44,-3.791],add(jl,-.31,-.157),add(jl,-.093,-.198),add(jl,0,-.159),add(jl,0,-.071)],[.29,.71])
 // am3zzw00011334–38. Right A-pillar, headliner, roof-to-hatch sleeve.
 const roof=[-5.681,12.867,-12.87],gate=[-4.853,12.457,-28.779]
 item('washJetRear','Liftgate washer nozzle','02200','Hatch-mounted jet below the spoiler.','body')
 box(black,[0,13.276,-30.304],[.202,.101,.089],.055)
 cyl(seal,[0,13.261,-30.299],.04,.145)
 cyl(black,[-.057,13.187,-30.295],.043,.138,'x')
 box(clip,[0,13.281,-30.344],[.101,.023,.012],.01)
 valve('washRV','Rear check valve','01600',-.831,12.943,-29.811,'body')
 tube('washRA','Rear hose A · right pillar','01600','washPump','washRB',[rp,[-7.249,3.521,5.147],[-7.132,3.875,5.129],[-7.098,4.594,4.726],[-7.109,5.526,4.375],[-7.477,6.337,3.954],[-7.811,6.976,3.084],[-7.998,7.721,1.435],[-7.981,8.081,-.952],[-7.583,8.536,-3.06],[-6.921,9.035,-4.362],[-6.413,9.444,-5.585],[-6.346,9.964,-6.96],[-5.955,11.181,-9.046],[-5.612,12.374,-11.637],roof],[.24,.392,.51,.657,.765,.838,.936],'body')
 joint(roof,[.12,.36,-1])
 tube('washRB','Rear hose B · headliner','01600','washRA','washRC',[roof,[-5.201,13.332,-14.381],[-5.139,13.672,-16.332],[-5.121,13.703,-18.743],[-5.027,13.536,-21.412],[-5.031,13.162,-23.681],[-5.062,12.799,-26.556],[-4.943,12.556,-27.993],gate],[.09,.23,.39,.54,.72,.857,.957],'body')
 joint(gate,[.137,-.122,-1])
 tube('washRC','Rear hose C · liftgate','01600','washRB','washRV',[gate,[-4.802,12.426,-29.071],[-4.496,12.519,-29.44],[-4.099,12.566,-29.665],[-3.433,12.692,-29.74],[-2.386,12.771,-29.847],[-1.432,12.905,-29.935],[-.946,12.943,-29.811]],[.316,.441,.659,.875],'body')
 const bellows=new T.CatmullRomCurve3([gate,[-4.802,12.426,-29.071],[-4.496,12.519,-29.44]].map(V))
 for(let i=0;i<14;i++){
  const p=bellows.getPointAt(i/14),q=bellows.getPointAt((i+1)/14)
  collar(p.toArray(),q.toArray(),i%2?.091:.077,i%2?black:rubber)
 }
 tube('washRD','Rear hose D · nozzle','01600','washRV','washJetRear',[[-.716,12.943,-29.811],[-.518,12.998,-29.99],[-.311,13.14,-30.213],[-.203,13.187,-30.295],[-.09,13.187,-30.295]],[],'body')
}
