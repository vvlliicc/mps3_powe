// US 2006 Mazdaspeed6. Layout references: owner book 8-11, Mazda USA
// 2006_MAZDASPEED6-1, charging E6U01170000W01, DSC HU/CM, HVAC locations.
// Viewed from the grille, +x is on the right, +z towards the radiator.
// Positions are photo studies. No hose lengths or electrical pin claims.
import {RoundedBoxGeometry} from '../lib/RoundedBoxGeometry.js'
import {put,S,cos,sin,tau,mix,sample,grid,box,cyl,rod,tor,line,mat,alloy,steel,chrome,seal,plastic,black,ivory,yellow,red} from '../bl/kit.js'
const zinc=mat(0xb8b8b1,.64,.32),oxide=mat(0x53565c,.51,.47),brass=mat(0xb79954,.65,.38)
const resin=mat(0xe0ddc9,.02,.49),tank=mat(0xb9c5b2,.07,.42),moulded=mat(0x3b3d42,.07,.56),rubber=mat(0x131516,.02,.66)
const pin=(x,y,z,r=.056,m=zinc)=>{
 cyl(steel,[x,y-.023,z],r*1.47,.034)
 cyl(m,[x,y+.011,z],r,.071,'y',6)
}
function label(x,y,z,w,d,m){
 box(m,[x,y,z],[w,.008,d],.003)
 for(let i=0;i<9;i++)box(seal,[x,y+.006,z+(i-4)*d*.091],[w*(i%3?.75:.56),.008,i%4?.009:.024])
}
export function ggSupply({piece}){
 const x=3.757,z=-2.221,y=7.58
 piece('battery','Battery and tray','electrics','charge','Long axis fore and aft. The hold-down runs out to the apron.',{drawingRows:[1]})
 box(black,[x,6.661,z],[1.333,1.736,2.325],.074)
 box(rubber,[x,5.817,z],[1.351,.129,2.392],.045)
 box(moulded,[x,y-.095,z],[1.343,.19,2.33],.067)
 for(const side of S){
  box(plastic,[x+.65*side,6.68,z],[.032,1.465,2.239],.015)
  for(let i=0;i<3;i++)cyl(black,[x-.161,y+.006,z+side*(.212+.317*i)],.108,.029)
  label(x+.365,y+.009,z+side*.6,.36,.722,yellow)
  const Z=z+side*.867
  cyl(zinc,[x-.437,y+.086,Z],.09,.167)
  tor(zinc,[x-.437,y+.127,Z],.129,.038,'y')
  pin(x-.29,y+.14,Z)
 }
 box(red,[x-.422,y+.154,z+.862],[.446,.243,.381],.074)
 box(red,[x-.165,y+.12,z+.862],[.222,.139,.207],.046)
 for(const d of [[.155,.009,.029],[.029,.009,.155]])box(red,[x-.422,y+.278,z+.863],d)
 piece('batteryBar','Battery hold-down and mounting stud','electrics','charge')
 const support=[[3.038,7.621,z],[3.433,7.641,z],[4.968,7.641,z],[5.211,7.546,z],[5.384,7.19,z],[5.558,7.007,z],[6.122,7.007,z]]
 grid(oxide,support.length-1,14,(u,v)=>{
  const [a,b,c]=support[Math.round(u*(support.length-1))]
  return [a,b+.038*cos(tau*v*2),c+.276*(v-.5)]
 })
 for(const s of S)line(plastic,support.map(([a,b,c])=>[a,b+.016,c+s*.124]),.024,44)
 cyl(steel,[3.06,6.788,z],.033,1.954)
 pin(3.067,7.697,z,.066,brass)
 pin(6.048,7.067,z,.073)
 piece('relay','Engine bay fuse and relay box','electrics','fuel','Main fuse block F-01. Select the lid separately to expose the relay sockets and fuse positions. The underside busbars are omitted.')
 // Separate load-terminal passages in the tray for 0114-201 and
 // 0912-101. Hole sizes are illustrative and are not pin dimensions.
 // Retain the original outer radius and replace only the two planar
 // faces. No change to the apron, sill or wing clearance envelope.
 const base=new RoundedBoxGeometry(1.494,.148,1.194,2,.033)
 const keep=[],normals=base.attributes.normal
 for(let i=0;i<normals.count;i+=3){
  if([0,1,2].every(n=>Math.abs(normals.getY(i+n))>.99999))continue
  keep.push(i,i+1,i+2)
 }
 base.setIndex(keep)
 put(black,base,[5.598,6.884,2.07])
 const tray=(a,b,c,d)=>{
  for(const s of S)grid(black,1,1,(u,v)=>[mix(a,b,u),6.884+s*.074,mix(c,d,v)],s>0)
 }
 let start=1.506
 for(const [x,z] of [[5.214,1.856],[5.123,2.045]]){
  tray(4.884,6.312,start,z-.05)
  tray(4.884,x-.05,z-.05,z+.05)
  tray(x+.05,6.312,z-.05,z+.05)
  for(const s of S){
   grid(black,1,1,(u,v)=>[x+s*.05,6.81+.148*u,z-.05+.1*v],s>0)
   grid(black,1,1,(u,v)=>[x-.05+.1*v,6.81+.148*u,z+s*.05],s<0)
  }
  start=z+.05
 }
 tray(4.884,6.312,start,2.634)
 for(const s of S){
  box(black,[5.598+s*.725,7.097,2.07],[.044,.351,1.16],.014)
  box(black,[5.598,7.097,2.07+s*.575],[1.464,.351,.044],.014)
 }
 box(moulded,[5.598,7.268,2.618],[1.445,.04,.051],.01)
 piece('relayLid','Main fuse block cover','electrics','fuel','Removable cover over the engine compartment fuse and relay box.')
 box(plastic,[5.595,7.365,2.07],[1.624,.174,1.282],.068)
 box(moulded,[5.428,7.486,2.07],[1.384,.144,1.283],.054,[.033,.016,-.06])
 for(const a of [5.123,6.032]){
  box(black,[a,7.254,2.709],[.174,.268,.076],.023)
  box(oxide,[a,7.239,2.752],[.141,.038,.031],.008)
 }
}
export function ggDSC({piece}){
 const dx=-5.491,dy=6.193,dz=3.897
 piece('dsc','DSC hydraulic unit and control module','hydraulics','absHydraulic',
  'Front right beside the washer neck. Four top outlets feed separate wheel lines. Pipe bends are estimated.',{drawingRows:[4]})
 box(zinc,[dx,dy,dz],[1.102,.868,.78],.052)
 box(black,[dx,dy,dz+.524],[1.16,.966,.308],.063)
 box(plastic,[dx,dy,dz+.695],[1.12,.808,.068],.031)
 cyl(steel,[dx,dy,dz-.607],.393,.544,'z',32)
 cyl(seal,[dx,dy,dz-.848],.337,.108,'z',32)
 for(const s of S){
  cyl(oxide,[dx+s*.443,dy+.235,dz+.73],.081,.078,'z',6)
  box(oxide,[dx+s*.421,dy-.494,dz],[.184,.187,1.203],.049)
 }
 piece('dscMount','DSC carrier, studs and nuts','hydraulics','absHydraulic','Side bracket against the right apron.',{drawingRows:[3,5]})
 box(steel,[-5.873,5.627,3.802],[1.501,.113,1.296],.037)
 box(oxide,[-6.536,5.919,3.812],[.154,.672,1.276],.054)
 for(const s of S){
  box(steel,[-6.214,5.982,dz+s*.33],[.551,.241,.203],.049)
  cyl(zinc,[-6.053,5.995,dz+s*.33],.067,.254,'x',6)
  pin(-6.243,6.12,dz+s*.33,.073)
 }
 piece('dsc','DSC hydraulic unit and control module','hydraulics','absHydraulic')
 // Port key 189602507 is a plan with the pump to the right. Rotate
 // the illustrated unit so its pump faces -Z in this installation.
 // The four outlets are on top. Both master unions flank the motor.
 for(let i=0;i<4;i++){
  const a=dx+[-.425,-.177,.177,.425][i],d=dz+.213
  cyl(oxide,[a,6.667,d],.074,.109,'y',6)
  cyl(black,[a,6.725,d],.038,.014)
  tor(zinc,[a,6.724,d],.05,.008,'y',16)
 }
 for(const j of [0,1]){
  const a=dx+(j?.434:-.434),d=dz-.454,h=6.779+j*.127,t=-3.401+j*.112
  const X=-4.34-j*.084,Y=7.391+j*.103
  const inlet=dy+.278
  piece('dsc','DSC hydraulic unit and control module','hydraulics','absHydraulic')
  cyl(oxide,[a,inlet,d],.084,.138,'z',6)
  const path=[[1.93,6.626,-2.805+j*.28],[1.719,6.626,-2.805+j*.28],[1.188,6.553,-2.805+j*.28],[.835,h,t],[.188,h,t],[-2.845,h,t],[X+.244,h,t],[X,h+.111,-2.825],[X,Y,-1.66],[X,Y,.46],[X-.017,7.554+j*.08,1.651],[X-.11,7.522+j*.1,2.506],[-4.668-j*.047,7.139+j*.151,2.643+j*.199],[a+.143,6.965+j*.147,2.651+j*.303],[a,6.769,2.802+j*.205],[a,inlet,3.106+j*.097],[a,inlet,d]]
  piece('brakePipe'+(j+1),'Master cylinder to DSC · '+(j+1),'hydraulics','absHydraulic',
   'DSC end at the '+(j?'secondary':'primary')+' inlet in 189602507. Master-end port identity and bends are illustrative.',{drawingRows:[2],connects:['master','dsc'],ends:[path[0],path.at(-1)]})
  line(oxide,path,.024,148,false,12)
  cyl(zinc,[a,inlet,d-.083],.1/Math.sqrt(3),.075,'z',6)
 }
}
export function ggBottle({piece}){
 piece('expansion','Coolant recovery reservoir','cooling','fan','Behind the fan shroud. See owner book 8-11. The mounting tabs are reconstructed.',{drawingRows:[6]})
 box(tank,[-1.156,5.753,5.972],[1.839,1.21,1.021],.252)
 box(resin,[-1.156,6.321,5.972],[1.879,.582,1.038],.263)
 box(ivory,[-1.156,6.221,5.972],[1.911,.068,1.078],.033)
 // 385630767, mounted behind fan assembly 6. The drawing shows the
 // carrier but does not specify the tab count, sections or centres.
 for(const x of [-1.677,-.607]){
  box(resin,[x,6.459,6.581],[.238,.121,.429],.033)
  box(resin,[x,6.372,6.492],[.083,.256,.248],.029)
  box(ivory,[x,6.46,6.748],[.268,.16,.081],.023)
 }
 for(const s of S)box(resin,[-1.15+s*.849,6.539,5.978],[.274,.134,.237],.046)
 cyl(resin,[-.925,6.666,6.054],.216,.28)
 cyl(black,[-.925,6.834,6.054],.256,.131,'y',32)
 for(let i=0;i<22;i++)cyl(seal,[-.925+.249*cos(tau*i/22),6.833,6.054+.249*sin(tau*i/22)],.019,.083,'y',7)
 tor(steel,[-.925,6.898,6.054],.163,.009,'y')
 piece('fillerNeck','Radiator filler neck and pressure cap','cooling','radiator','Separate from the reservoir cap. Owner book, page 8-11.')
 const pipe=[[1.201,6.328,7.371],[1.201,6.328,6.738],[1.201,6.516,6.385],[1.201,6.995,6.315]]
 line(black,pipe,.138,24,false,20)
 cyl(black,[1.201,6.967,6.315],.201,.199)
 box(zinc,[1.201,7.053,6.315],[.693,.114,.242],.05)
 cyl(zinc,[1.201,7.091,6.315],.257,.109,'y',34)
 tor(chrome,[1.201,7.157,6.315],.225,.013,'y',30)
 cyl(yellow,[1.201,7.15,6.315],.21,.012,'y',30)
 for(let j=0;j<4;j++)box(seal,[1.201,7.157,6.274+j*.033],[j%2?.234:.185,.005,.016])
 const path=[[-.722,6.692,6.066],[-.511,6.702,6.066],[-.217,6.789,6.105],[.804,6.914,6.305],[1.046,6.926,6.315]]
 piece('ventHose','Radiator overflow to recovery reservoir','cooling','fan','Estimated run between the neck and the bottle.',{drawingRows:[5],connects:['expansion','fillerNeck'],ends:[path[0],path.at(-1)]})
 line(rubber,path,.054,44,false,12)
 for(const x of [-.584,.939])cyl(alloy,[x,x<0?6.699:6.924,x<0?6.066:6.311],.061,.061,'x')
}

// Recessed L-shaped lid. The MAF sits in the cut-out beside the outlet.
export function ggInduction({piece},duct,u,w){
 const lid=(a,b,y,d)=>{
  const x=mix(a,b,y),z=mix(2.881,5.076,d)
  return [x,7.079+.275*(1-d)+.087*(u-x),z]
 }
 const stations=[[0,4.966],[.645,4.72],[.667,3.64],[1,3.64]]
 for(let i=1;i<stations.length;i++){
  const [s,a]=stations[i-1],[e,b]=stations[i]
  const pt=(t,v)=>lid(mix(a,b,v),6.064,t,mix(s,e,v))
  grid(moulded,12,6,pt)
  for(const t of S){
   const edge=v=>pt((t+1)/2,v)
   grid(plastic,6,3,(u,v)=>{const p=edge(u);p[1]=mix(p[1],6.246,v);return p})
   line(seal,sample(6,edge),.018,9)
  }
  if(i!==2)for(const v of [i===1?0:1]){
   grid(plastic,14,3,(u,d)=>{const p=pt(u,v);p[1]=mix(p[1],6.246,d);return p})
   line(black,sample(18,t=>pt(t,v)),.028,24)
  }
 }
 for(let i=0;i<7;i++)box(seal,[6.091,5.731,3.194+i*.234],[.119,.903,.06],.016)
 box(plastic,[4.781,5.941,5.582],[1.52,.724,1.104],.086)
 box(rubber,[4.781,5.967,6.083],[1.79,.809,.206],.076)
 for(const s of S){
  const a=u+s*.891
  line(zinc,[[a-.082,6.494,5.057],[a-.081,6.282,5.138],[a,6.184,5.15],[a+.081,6.282,5.138],[a+.082,6.494,5.057]],.022,20)
  box(black,[a,6.455,5.091],[.172,.098,.076],.026)
 }
 const path=[[4.814,6.768,3.95],[4.527,6.768,3.321],[4.281,6.756,2.818],[3.697,6.718,1.625],[3.493,6.663,.452],[3.148,6.604,-.337],[2.167,6.192,-1.443],[1.494,5.066,-1.625],[.833,5.052,-1.623]]
 duct(piece,'suction','Air cleaner to compressor','turbo',path,.367,'airbox','snail')
 const at=t=>path[2].map((x,i)=>mix(x,path[3][i],t))
 for(let j=0;j<11;j++){
  const a=.079*j
  rod(moulded,at(a),at(a+.056),.398,24,.429)
  rod(moulded,at(a+.056),at(a+.079),.429,24,.394)
 }
 for(const t of [-.069,.897]){
  rod(alloy,at(t),at(t+.067),.413,24)
  const p=at(t)
  box(steel,[p[0],p[1]+.411,p[2]],[.175,.072,.092],.029,[0,.405,0])
 }
 piece('maf','Mass airflow sensor and housing','air','turbo','Mounted at the air cleaner outlet before the ribbed inlet boot.')
 rod(black,path[1],path[2],.389,34)
 box(plastic,[4.431,7.145,3.165],[.506,.211,.387],.057,[0,.452,0])
 box(black,[4.448,7.214,3.204],[.315,.121,.257],.036,[0,.452,0])
 for(const s of S)pin(4.435+s*.188,7.253,3.154-s*.091,.033)
}
export function ggTrim({piece,color}){
 piece('aprons','Upper aprons and strut towers','bay','spec')
 for(const side of S){
  const x=side*5.727
  cyl(black,[x,8.013,-.085],.769,.069,'y',56)
  tor(oxide,[x,8.061,-.085],.403,.036,'y',44)
  cyl(steel,[x,8.074,-.085],.155,.057,'y',20)
  pin(x,8.121,-.085,.089,brass)
  for(let i=0;i<3;i++){
   const a=tau*i/3
   pin(x+.684*cos(a),8.102,-.085+.684*sin(a),.083,brass)
  }
  box(color,[side*6.737,7.681,-.218],[.54,.367,1.998],.101)
  label(side*6.764,7.872,-.257,.431,1.09,ivory)
 }
 // Insulating pad between the wheel house and the right-hand engine mount.
 grid(rubber,21,32,(u,v)=>[-6.477+1.695*u+.187*v,6.456+.74*(1-v)**2-.409*u*u+.044*cos(4*tau*u),1.303+1.571*v])
 piece('upperPanel','Upper radiator duct and bonnet latch','bay','bumper')
 const spine=sample(41,t=>[(t-.5)*11.7,7.097+.045*cos(tau*t),6.713-.51*(2*t-1)**6])
 line(rubber,spine,.058,84)
 for(let i=1;i<41;i+=4){
  const [x,y,z]=spine[i]
  box(seal,[x,y-.015,z],[.097,.158,.221],.036)
  pin(x,6.993,z+.53,.055,black)
 }
 piece('bulkhead','Bulkhead, cowl seal and engine loom','bay','wiring')
 grid(plastic,42,12,(u,v)=>[(u-.5)*14.054,8.106+.314*v+.106*cos(tau*u),-3.48-.487*v+.182*cos(tau*u)])
 for(let i=0;i<28;i++){
  const u=(i+.5)/28
  box(black,[(u-.5)*13.92,8.236+.12*cos(tau*u),-3.667+.243*cos(tau*u)],[.057,.195,.52],.026,[.376,0,0])
 }
}

export function ggMount({piece}){
 piece('camCover','Gen 1 cam cover and breather','engine','engine')
 box(alloy,[-3.494,6.978,1.02],[.549,.208,2.643],.179)
 for(let i=0;i<3;i++){
  const a=[-3.654,7.091,.513+i*.77]
  cyl(zinc,[a[0],6.977,a[2]],.121,.185)
  pin(...a)
 }
 box(zinc,[-3.491,6.981,1.005],[.125,.154,1.921],.056)
 piece('rhMount','Right engine mount and bracket','engine','mount','Illustrated location on the timing cover side. Rubber isolation and bolt centres remain approximate.')
 box(oxide,[-5.032,6.71,1.888],[1.026,.206,.782],.087)
 cyl(rubber,[-4.828,6.983,1.899],.359,.464)
 cyl(zinc,[-4.828,7.256,1.899],.374,.177)
 cyl(black,[-4.828,7.362,1.899],.235,.098)
 pin(-4.828,7.438,1.899,.105,brass)
 box(zinc,[-4.222,7.196,1.899],[1.208,.181,.471],.086)
 for(const s of S){
  rod(alloy,[-4.687,7.257,1.893],[-3.692,7.157,1.852+s*.377],.094,9)
  cyl(zinc,[-3.712,7.094,1.852+s*.377],.138,.282)
  pin(-3.712,7.26,1.852+s*.377,.076)
  pin(-5.323,6.833,1.885+s*.241,.063)
 }
}
