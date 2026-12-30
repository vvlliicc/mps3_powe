// 2006 Mazdaspeed6, L3 with TC. Coordinates in 100 mm units. Workshop
// inspection dimensions below do not specify the bay or cutaway datums.
import {ggAirPort} from './gg-air-detail.js'
import {T,S,tau,cos,sin,mix,sample,grid,put,line,rod,tor,cyl,box,mat,alloy,chrome,steel,seal,plastic,black} from '../bl/kit.js'
const cut=mat(0xb4b5af,.72,.27),liner=mat(0x68676a,.73,.24),iron=mat(0x4c5056,.68,.38)
const copper=mat(0xb78349,.7,.32),spring=mat(0x444a55,.71,.29),shaft=mat(0xa6aba9,.72,.25)
const X=-.876,Z=.894,deck=5.58,bore=.43755
const station=i=>X+(i-1.5)*1.019
const four=[0,1,2,3]

// Keep the deck and bore rims coincident. The openings are holes in the
// casting rather than circles drawn on a closed face.
function plate(m,x,y,w,h,holes,thickness,base,horizontal=true){
 const shape=new T.Shape()
 shape.moveTo(x-w/2,y-h/2)
 shape.lineTo(x+w/2,y-h/2)
 shape.lineTo(x+w/2,y+h/2)
 shape.lineTo(x-w/2,y+h/2)
 shape.closePath()
 for(const [u,v,r,n=24] of holes){
  const hole=new T.Path()
  for(let i=0;i<n;i++){
   const a=-i*tau/n
   hole[i?'lineTo':'moveTo'](u+r*cos(a),v+r*sin(a))
  }
  hole.closePath()
  shape.holes.push(hole)
 }
 const g=new T.ExtrudeGeometry(shape,{depth:thickness,bevelEnabled:false})
 // Rotate local Y to Z and local extrusion to -Y.
 put(m,g,horizontal?[0,base,0]:[0,0,base],horizontal?[Math.PI/2,0,0]:null)
}
const bores=four.map(i=>[station(i),Z,bore,256])
const bolts=S.flatMap(s=>[0,1,2,3,4].map(i=>[X+(i-2)*1.019,Z+s*.742,.063]))

// Cylinder Block Inspection, step 2. Each liner is open at both ends.
// Diameter 87.510 mm. The 42 mm measuring station lies within the liner.
export function ggBlock(cast){
 const bottom=3.985,z=1.061
 // Recess each sleeve into the casting. Leaving a second wall just
 // 0.001 mm behind the liner produces depth flicker at normal zoom.
 const thickness=.037
 const seats=bores.map(([x,z,r,n])=>[x,z,r+thickness,n])
 plate(cast,X,z,4.967,2.716,[...seats,...bolts],deck-bottom,deck)
 for(const i of four){
  const x=station(i)
  grid(liner,256,1,(u,v)=>[x+bore*cos(u*tau),mix(bottom,deck,v),Z+bore*sin(u*tau)])
  for(const y of [deck,bottom])grid(cut,256,1,(u,v)=>[x+(bore+v*thickness)*cos(tau*u),y,Z+(bore+v*thickness)*sin(tau*u)],y===bottom)
  // Cast skirt and gussets below the cylinder barrels.
  cyl(cast,[x,3.382,z+.687],.664,1.231)
  box(cast,[x,4.267,2.39],[.821,1.566,.124],.06)
  for(const s of S)box(alloy,[x+s*.39,4.141,2.396],[.067,1.744,.121],.032)
 }
 for(const [x,z] of bolts)tor(cut,[x,deck,z],.085,.014,'y',24,6)
}

// Fig. 364217766. Separate deck and four recessed chambers, paired valve
// openings, spark-plug wells and runners. Port blends are illustrative.
export function ggHead(){
 const top=6.622,base=deck+.066,z=1.061
 plate(cut,X,z,5.047,3.241,[...bores,...bolts],base-deck,base)
 plate(alloy,X,z,5.047,3.241,[...four.map(i=>[station(i),Z,.112]),...bolts],.079,top)
 for(const s of S){
  box(alloy,[X+s*2.467,6.105,z-.068],[.113,1.027,3.002],.046)
  const locations=four.map(i=>[X+(i-1.5)*(s===1?1.043:1.04),s===1?5.874:5.945,s===1?.259:.194,40])
  plate(alloy,X-(s===1?.061:0),(base+top)/2,s===1?4.925:5.047,top-base,locations,.119,s===1?2.5625:-.5595,false)
  for(const [x,y,r] of locations)tor(cut,[x,y,s===1?2.68:-.559],r+.025,.026)
 }
 for(const i of four){
  const x=station(i),openings=[]
  for(const s of S)for(const k of S){
   const a=x+k*.192,b=Z+s*.177,r=s===1?.145:.128
   openings.push([a,b,r])
   tor(steel,[a,base+.079,b],r+.011,.016,'y',32)
   const end=[X+(i-1.5)*(s===1?1.043:1.04),s===1?5.874:5.945,s===1?2.565:-.444]
   line(liner,[[a,base+.08,b],[a,5.823,b+s*.137],[a-.046*k,5.87,b+s*.388],end],r,21,false,18)
  }
  grid(liner,64,1,(u,v)=>[x+bore*cos(tau*u),base+v*.09,Z+bore*sin(tau*u)])
  plate(alloy,x,Z,.912,.912,[...openings,[x,Z,.068]],.063,base+.144)
  grid(steel,32,1,(u,v)=>[x+.112*cos(u*tau),mix(base+.144,top-.079,v),Z+.112*sin(u*tau)])
  tor(cut,[x,top,Z],.126,.017,'y',32)
  // Machined shoulder below the plug hex and threaded bore.
  grid(cut,32,1,(u,v)=>[x+.069*cos(tau*u),6.365+.203*v,Z+.069*sin(tau*u)])
  for(const y of [6.365,6.568])grid(cut,32,1,(u,v)=>[x+(.069+v*.043)*cos(tau*u),y,Z+(.069+v*.043)*sin(tau*u)])
 }
 for(const [x,z,r] of bolts)grid(steel,24,1,(u,v)=>[x+r*cos(u*tau),mix(base,top-.079,v),z+r*sin(u*tau)])
}

// Valve/guide inspection, steps 1–6. Valve seat inspection, steps 1–2.
// Local coordinates run from the combustion face toward the tappet.
// The section is displayed on its own. Its cam position and valve splay are
// layout estimates. Neither is a mounting dimension in the workshop table.
export const ggCamY=7.89
export function ggValves(piece){
 piece('valves','Sixteen valves, guides, springs and tappets','internal','head',
  'Valve spring installed height 37.90 mm. The inspection load is 171.5 N. Static section only. No spring forces, tappet travel or cam lash simulated.',
  {drawingRows:[2,3,4,5,6],sectionOnly:true})
 for(const i of four)for(const k of S)for(const s of S){
  const x=station(i)+k*.198, intake=s===1
  const length=intake?1.0339:1.0465,r=intake?.02989:.02986
  const margin=intake?.017:.019,face=intake?.165:.145
  const dy=Math.cos(.155),dz=s*Math.sin(.155)
  const p=(t,a=0,b=0)=>{
   const d=t-length-.203
   return [x+a,ggCamY+d*dy-b*dz,Z+s*.374+d*dz+b*dy]
  }
  const ring=(m,t,h,r0,r1,n=32)=>grid(m,n,1,(u,v)=>{
   const rad=mix(r0,r1,v)
   return p(mix(t,h,v),rad*cos(u*tau),rad*sin(u*tau))
  })
  const sleeve=(m,t,h,r0,r1)=>{
   for(const r of [r0,r1])ring(m,t,h,r,r)
   for(const d of [t,h])ring(m,d,d,r0,r1)
  }
  // Valve face and 45-degree contact band, width 1 mm on the slope.
  rod(steel,p(0),p(margin),face,36)
  ring(cut,margin,margin+.031,face,face-.031)
  ring(steel,margin+.031,.115,face-.031,r)
  const t=margin+.012,h=.01/Math.sqrt(2)
  ring(copper,t,t+h,face-.012,face-.012-h)
  sleeve(copper,t,t+h,face-.012,face+.009)
  rod(shaft,p(.115),p(length),r,32)
  const bottom=length-.474
  // A projected guide and seal inside the spring. 6.024 mm guide ID.
  sleeve(copper,bottom-.304,bottom+.125,.03012,.062)
  sleeve(seal,bottom+.095,bottom+.147,.03012,.07)
  sleeve(alloy,bottom-.026,bottom,.062,.142)
  // Helix with two flat lead-outs. Radial wire section in the local
  // meridian plane keeps the envelope on the two installed seat planes.
  const rise=.379,wire=.016
  grid(spring,144,8,(u,v)=>{
   const a=u*tau*6.25,q=.107+wire*cos(v*tau)
   const t=bottom+wire+(rise-2*wire)*Math.min(1,Math.max(0,(u-.08)/.84))
   return p(t+wire*sin(v*tau),q*cos(a),q*sin(a))
  })
  const seat=bottom+rise
  sleeve(iron,seat,seat+.032,.052,.134)
  for(const side of S)grid(copper,16,1,(u,v)=>{
   const a=side*(.039+u*(Math.PI-.078)),q=.049+.012*v
   return p(seat-.012+v*.071,q*cos(a),q*sin(a))
  })
  sleeve(steel,seat+.034,seat+.047,r,.062)
  // Tappet Inspection, step 2. Open skirt and a solid pad above the stem.
  sleeve(iron,length-.201,length+.035,.141,.154875)
  rod(cut,p(length),p(length+.037),.154875,36)
 }
}

// High-pressure pump removal, figures 449778687 and 449786488. Add
// detail to the existing host without moving either fuel-line connection.
export function ggPump({piece}){
 piece('pumpHP')
 const y=6.736,z=.854
 const at=(x,r=0,a=0)=>[x,y+r*cos(a),z+r*sin(a)]
 const bolt=(x,r,a)=>{
  const start=at(x,r,a)
  rod(steel,start,at(x+.143,r,a),.036,12)
  cyl(cut,at(x+.143,r,a),.072,.026,'x')
  cyl(steel,at(x+.169,r,a),.054,.051,'x',6)
 }
 // Cover, its gasket and four short cover fasteners.
 for(const s of S)for(const k of S)bolt(1.62,.407,s*(k===1?.91:2.232))
 box(alloy,[1.664,y,z],[.152,.671,.838],.074)
 box(iron,[1.603,y,z],[.039,.66,.808],.018)
 cyl(cut,at(1.806),.32,.14,'x',40)
 cyl(steel,at(1.887),.29,.039,'x',40)
 tor(seal,at(1.908),.26,.018,'x')
 // Triangular pump flange with three ears. The spill-valve plug and
 // high-pressure pipe union face different sides of the assembly.
 for(let i=0;i<3;i++){
  const a=tau*i/3
  rod(alloy,at(1.867,.223,a),at(1.867,.305,a),.097,18)
  bolt(1.8,.305,a)
 }
 box(seal,[2.39,7.137,z],[.182,.151,.229],.022)
 box(iron,[2.373,7.224,z],[.119,.048,.105],.016)
 for(const k of S)cyl(copper,[2.486,7.139,z+k*.047],.014,.025,'x',12)
 rod(cut,[2.09,6.536,z+.079],[2.072,6.531,z+.167],.104,6)
 rod(iron,[2.072,6.531,z+.167],[2.05,6.529,z+.218],.087,6)
}

// Intake location index 452131340. Locate each shutter at the runner
// entry, the diaphragm at the shaft end and the solenoid above the runners.
export function ggSwirl({piece}){
 const y=5.818,z=2.825
 piece('swirl','Variable swirl shutters, spindle and actuator','air','turbo',
  'Intake location index, item 3. Blade shape, axis angle and linkage travel are estimated.',{drawingRows:[3]})
 cyl(steel,[-.857,y,z],.027,4.324,'x',24)
 for(const i of four){
  const x=X+(i-1.5)*1.043
  box(iron,[x,y+.053,z],[.39,.253,.027],.01,[.356,0,0])
  for(const s of S){
   cyl(alloy,[x+s*.337,y,z],.06,.074,'x',18)
   cyl(cut,[x+s*.124,y,z+.016],.026,.063,'z',6)
  }
 }
 cyl(steel,[1.283,y,z],.071,.074,'x',16)
 rod(steel,[1.283,y,z],[1.283,5.637,2.906],.043,12)
 rod(cut,[1.283,5.637,2.906],[1.307,5.552,3.179],.028,16)
 cyl(black,[1.306,5.554,3.27],.219,.229,'z',40,.157)
 tor(steel,[1.306,5.554,3.365],.21,.031)
 cyl(iron,[1.306,5.554,3.424],.154,.111,'z',32,.215)
 box(alloy,[1.029,5.546,3.274],[.473,.132,.236],.046)
 piece('swirlSolenoid','Variable swirl solenoid valve and vacuum hoses','air','turbo',
  'Intake location index, item 4. Vacuum routing and connector wiring require confirmation.',{drawingRows:[4]})
 box(steel,[-1.924,6.048,3.427],[.529,.082,.289],.029)
 cyl(iron,[-1.903,6.164,3.451],.103,.411,'x',28)
 box(black,[-2.128,6.186,3.449],[.193,.153,.192],.028)
 box(plastic,[-2.207,6.268,3.449],[.083,.04,.098],.015)
 for(const p of [
  [[-1.734,6.158,3.456],[-1.634,6.158,3.456],[-1.468,6.161,3.477],[-.44,6.175,3.506],[.63,6.129,3.51],[1.13,6.02,3.51],[1.306,5.842,3.484],[1.306,5.64,3.431]],
  [[-1.836,6.21,3.453],[-1.836,6.225,3.628],[-1.85,6.06,3.922],[-1.853,5.713,4.104],[-1.853,5.183,4.254],[-1.853,4.614,4.04]]
 ]){
  line(seal,p,.031,49,false,12)
  for(const seg of [p,p.slice().reverse()]){
   const [a,b]=seg
   rod(steel,a,a.map((v,i)=>mix(v,b[i],.42)),.042,14)
  }
 }
}

// Intake air removal 334911165, items 1–3. The lower case has its own
// resonator branch. Its pressings and air filter media are schematic.
export function ggAirbox(u,w){
 const a=5.748,b=4.603
 plate(plastic,u,w+.061,2.475,2.03,[[a,b,.241,36]],.099,4.427)
 for(const s of S){
  box(plastic,[u+s*1.18,5.285,w+.061],[.115,1.79,2.018],.053)
  if(s>0)ggAirPort(u,5.285,w+.061+.962)
  else box(plastic,[u,5.285,w+.061+s*.962],[2.462,1.79,.106],.048)
  box(seal,[u+s*1.239,6.167,w],[.114,.208,2.232],.05)
  box(seal,[u,6.167,w+s*1.069],[2.444,.208,.099],.044)
 }
 const paper=mat(0xcbbca1,.04,.73)
 grid(paper,84,1,(t,v)=>[mix(u-1.214,u+1.214,t),6.084+.117*(Math.round(t*84)%2),w+(v-.5)*2.05])
 grid(plastic,36,1,(t,v)=>[a+.241*cos(t*tau),4.412-v*.329,b+.241*sin(t*tau)])
 grid(plastic,36,1,(t,v)=>[a+.286*cos(t*tau),4.375-v*.292,b+.286*sin(t*tau)])
 tor(seal,[a,4.128,b],.27,.035,'y',36)
 // Two frame-side grommets and the inboard one, as in the air cleaner case note.
 for(const [x,z] of [[5.912,3.253],[5.912,4.874],[3.837,3.992]]){
  cyl(plastic,[x,4.282,z],.084,.18)
  tor(seal,[x,4.238,z],.107,.037,'y',24)
 }
}
export function ggResonator({piece}){
 piece('resonator','Air cleaner resonance chamber','air','intake',
  'Below the air cleaner, item 2. Neck diameter, mount position and cavity volume are approximate.',{drawingRows:[2]})
 const x=5.836,y=3.413,z=4.901
 // The neck drops outboard of the longitudinal rail before the chamber
 // widens ahead of it. Do not run the acoustic cavity through the rail.
 box(black,[x,y,z],[.862,1.232,1.354],.147)
 box(plastic,[5.766,y,5.823],[.982,1.004,.749],.129)
 box(plastic,[x,y,z],[.928,.064,1.389],.031)
 for(let i=0;i<4;i++)box(plastic,[x-.322+i*.214,y,z],[.044,1.277,1.394],.021)
 for(let i=0;i<5;i++)box(plastic,[x,y,z-.53+i*.26],[.907,1.264,.041],.02)
 for(let i=0;i<3;i++)box(black,[5.766,y-.28+i*.28,5.823],[1.012,.049,.804],.018)
 cyl(plastic,[5.748,4.056,4.603],.251,.23,'y',36)
 tor(iron,[5.748,4.082,4.603],.251,.028,'y')
 cyl(cut,[5.482,y,6.229],.089,.086,'z',6)
}

// Fig 395423954, key 395442314 item 8. Form two wings around the
// collector cut-out so the lower insulator does not cross the turbine.
export function ggInsulator({piece}){
 piece('heatLower','Lower exhaust manifold insulator','exhaust','exhaust',
  'Lower formed shield. Clearance under thermal expansion and stand-off heights remain unverified.',{drawingRows:[8],hotSide:true})
 const sheet=mat(0x978e83,.58,.364)
 for(const s of S){
  const point=(u,v)=>{
   const d=.06+u*1.782,z=-.615-v*(.051+.491*Math.min(1,Math.max(0,(d-(s===1?1.39:.53))/.28)))
   return [X+s*d,5.556-.109*Math.sin(u*Math.PI)+.047*v+.038*Math.cos(6*tau*u)*Math.sin(Math.PI*v),z]
  }
  grid(sheet,54,12,point)
  for(const v of [0,1])line(cut,sample(43,t=>point(t,v)),.017,52)
  const [x,y,z]=point(.931,.41)
  cyl(iron,[x,y,z],.098,.059)
  cyl(cut,[x,y-.041,z],.057,.057,'y',6)
  cyl(sheet,[x,y+.116,z],.061,.241)
 }
 box(sheet,[X,5.566,-.642],[.237,.034,.073],.015)
}
