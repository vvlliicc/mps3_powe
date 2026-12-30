// Additional BL service assemblies. Coordinates are visual estimates in
// 100 mm units. Use the numbered drawing links for component identification.
import {S,tau,pi,sin,cos,mix,mat,part,parts,box,cyl,rod,tor,line,grid,black,alloy,steel,seal,chrome,plastic,ivory} from './kit.js'
import {mazda} from './bodybook.js'
const service=(article,layer='base')=>(id,title,info='Illustrative geometry. Mounting and running clearances require confirmation.')=>{
 const url=mazda+'esicont/srvc/html/id'+article+'.html'
 part(id,title,info,layer)
 Object.assign(parts[id],{doc:url,manual:url,does:info})
}
const ring=(m,[x,y,z],inner,outer,h,axis='x',n=48)=>{
 const p=(d,r,a)=>axis==='x'?[x+d,y+r*cos(a),z+r*sin(a)]:[x+r*cos(a),y+d,z+r*sin(a)]
 for(const s of S){
  grid(m,n,1,(u,v)=>p(s*h/2,mix(inner,outer,v),u*tau))
  grid(m,n,1,(u,v)=>p((v-.5)*h,s<0?inner:outer,u*tau))
 }
}
const gold=mat(0xa5824e,.68,.47),friction=mat(0x4e4845,.08,.81),cast=mat(0x8e928d,.65,.53)
const point=(x,r=0,a=0)=>[x,3.39+r*cos(a),.83+r*sin(a)]
const clutch=service('0510008003c4')
clutch('pilotBearing','Pilot bearing','Shown 4.5 mm below the crankshaft end face. ESI am3zzw00007712 gives 4.0 to 5.0 mm. Other bearing dimensions are estimates.')
ring(steel,point(1.501),.118,.156,.12)
ring(chrome,point(1.501),.081,.098,.12)
for(let i=0;i<14;i++)cyl(alloy,point(1.506,.108,tau*i/14),.011,.106,'x',8)
clutch('flywheel','Flywheel and starter ring')
ring(cast,point(1.6195),.303,1.426,.21)
ring(steel,point(1.619),1.415,1.472,.14)
ring(alloy,point(1.737),.752,1.253,.025)
for(let i=0;i<98;i++){
 const a=tau*i/98
 box(steel,point(1.619,1.496,a),[.139,.067,.047],.007,[a,0,0])
}
for(let i=0;i<8;i++)cyl(steel,point(1.732,.378,tau*i/8),.062,.051,'x',6)
clutch('clutchDisc','Clutch disc')
ring(steel,point(1.796),.177,1.19,.028)
for(const s of S)ring(friction,point(1.796+s*.029),.762,1.205,.035)
ring(steel,point(1.79),.121,.238,.29)
for(let i=0;i<12;i++){
 const a=tau*i/12
 box(steel,point(1.79,.128,a),[.28,.032,.028],.005,[a,0,0])
 cyl(gold,point(1.796,1.048,a),.029,.079,'x',12)
}
for(let i=0;i<6;i++){
 const a=tau*i/6
 box(steel,point(1.796,.507,a),[.126,.202,.431],.031,[a,0,0])
 for(let k=0;k<7;k++){
  const p=point(1.796,.507,a)
  tor(gold,[p[0],p[1]-(k-3)*.047*sin(a),p[2]+(k-3)*.047*cos(a)],.076,.016,[a,0,0],18)
 }
}
clutch('pressurePlate','Clutch cover and pressure plate')
ring(cast,point(1.895),.747,1.243,.105)
ring(steel,point(1.994),.898,1.34,.108)
ring(steel,point(1.884),1.297,1.34,.319)
for(let j=0;j<18;j++){
 const a=tau*j/18
 grid(steel,6,4,(u,v)=>point(2.056+.106*(1-v),mix(.31,.984,v),a+.147*(2*u-1)))
 if(j%3===0){
  box(cast,point(1.797,1.363,a),[.145,.119,.246],.025,[a,0,0])
  cyl(chrome,point(1.875,1.361,a),.069,.064,'x',6)
 }
}
clutch('releaseBearing','Clutch release collar')
ring(chrome,point(2.2155),.178,.356,.107)
ring(black,point(2.2955),.187,.341,.091)
ring(steel,point(2.3225),.178,.402,.059)
clutch('clutchFork','Clutch release fork')
const forkEnd=[2.27,3.788,1.408]
for(const s of S)line(steel,[[2.286,3.183+s*.266,1.016-s*.211],[2.323,3.405+s*.294,1.149-s*.186],forkEnd],.082,14,false,12)
rod(cast,forkEnd,[2.248,4.321,1.992],.089,14)
rod(cast,[2.248,4.321,1.992],[2.01,4.464,2.158],.089,14)
cyl(steel,[2.024,4.469,2.157],.133,.124,'x')
clutch('clutchBoot','Clutch release fork boot')
for(let i=0;i<5;i++)tor(seal,[2.196+.015*i,4.374-.029*i,2.066-.035*i],.174-.013*i,.051,[-.73,0,0],24)
line(seal,[[2.181,4.369,2.076],[2.251,4.226,1.879]],.123,8,false,18)

const trans=service('0515l1800500')
for(const s of S){
 trans(s>0?'diffSealL':'diffSealR','Differential oil seal · '+(s>0?'left':'right'))
 const c=[s>0?4.307:1.859,3.015,-1.27]
 ring(black,c,s>0?.169:.177,.329,.106)
 tor(steel,c,.284,.018,'x')
}
trans('gearOil','Transaxle oil level reference','Cutaway indication at the inspection opening. The fluid quantity and hole position are estimates.')
ring(steel,[4.312,3.83,.852],.112,.158,.108)
cyl(gold,[4.329,3.83,.852],.123,.017,'x',30)

const fuel=service('0114d9801600','chassis')
fuel('tankStraps','Fuel tank retaining straps')
for(const s of S){
 const path=[[3.064,-19.063],[2.365,-19.189],[2.013,-19.569],[1.978,-20.098],[1.978,-22.754],[2.015,-23.27],[2.452,-23.655],[3.107,-23.771]]
 for(let i=1;i<path.length;i++)grid(steel,1,1,(u,v)=>[s*2.719+.289*(u-.5),...path[i-1].map((x,j)=>mix(x,path[i][j],v))])
 for(const [y,z] of [path[0],path.at(-1)]){box(steel,[s*2.719,y,z],[.316,.071,.367],.032);cyl(alloy,[s*2.719,y-.043,z],.095,.094,'y',6)}
}
fuel('tankFeedSnap','Tank supply line quick connector')
cyl(black,[-6.332,1.655,-19.373],.105,.366,'z')
tor(chrome,[-6.332,1.655,-19.339],.102,.021)
fuel('tankVapourSnap','Tank vapour line quick connector')
line(black,[[3.516,4.43,-24.428],[3.507,4.594,-24.528],[3.335,4.562,-24.563],[2.798,4.562,-24.563]],.068,14,false,14)
cyl(black,[3.021,4.562,-24.563],.083,.31,'x')
tor(steel,[3.021,4.562,-24.563],.083,.01,'x')
part('vapourLine','Canister purge line','The valve and canister connections are shown schematically. The route under the vehicle and through the engine bay is an estimate.','chassis',{doc:mazda+'esicont/srvc/html/id0116f3804300.html'})
line(black,[[2.937,4.562,-24.563],[2.374,4.562,-24.563],[1.793,4.635,-24.543],[.553,4.627,-24.559],[-3.628,4.629,-24.537],[-4.663,4.546,-24.37],[-4.798,4.452,-22.689],[-5.612,4.175,-21.769],[-6.319,3.866,-21.502],[-6.495,3.293,-21.224],[-6.556,2.186,-20.941],[-6.556,1.689,-20.476],[-6.556,1.645,-18.26],[-6.556,1.644,-13.974],[-6.556,1.645,-8.571],[-6.524,1.646,-5.208],[-6.074,1.788,-4.482],[-5.129,2.221,-4.468],[-4.951,3.557,-4.407],[-4.67,5.917,-4.363],[-3.291,7.107,-4.542],[-1.258,7.156,-4.535],[.726,7.143,-4.081],[1.058,7.115,-3.588],[1.297,7.074,-2.581],[1.622,7.017,-1.701],[2.066,6.889,-1.042],[2.341,6.803,-.268],[2.522,6.92,.302],[2.297,6.974,1.64],[1.836,6.92,2.199]],.039,221,false,10)
fuel('pumpRing','Fuel pump retaining plate')
ring(steel,[-3.449,4.489,-21.049],.671,.916,.108,'y')
for(let j=0;j<8;j++)cyl(alloy,[-3.449+.833*cos(j*pi/4),4.552,-21.049+.833*sin(j*pi/4)],.048,.053,'y',6)
fuel('pumpSeal','Fuel pump O-ring')
tor(seal,[-3.449,4.093,-21.049],.826,.046,'y',48)
fuel('neckProtector','Fuel filler neck protector')
ring(plastic,[8.243,7.927,-26.486],.211,.344,.194)
fuel('neckDust','Fuel filler neck dust cover')
tor(seal,[8.159,7.927,-26.486],.366,.087,'x')
fuel('fillerShield','Optional fuel filler pipe protector','ESI position 15 applies to vehicles fitted with the protector. Fitment unknown. The shield shape and mounting locations are approximate.')
const shield=[[6.494,4.318,-21.302],[6.498,5.623,-22.083],[6.511,6.767,-22.922],[6.513,7.411,-23.981]]
for(let k=1;k<shield.length;k++)grid(plastic,2,5,(u,v)=>shield[k-1].map((q,j)=>mix(q,shield[k][j],v)+(j===0?.764*(u-.12):j===1?.09*sin(pi*u):-.244)))
for(const [x,y,z] of [shield[1],shield[3]])rod(steel,[x,y,z-.239],[x+.235,y,z+.076],.038)

// 04-11 front brake hose and rigid line. The clip sits at the wheelhouse
// fitting. The strut carries the middle ferrule. Bends are illustrative.
const brake=service('0411001903p3','chassis')
// Keep tube and ferrule materials separate in the circuit view.
const brakeTube=steel.clone()
brakeTube.name='brake_tube'
for(const s of S){
 const code=s>0?'FL':'FR'
 const stop=[s*5.961,4.573,-2.583]
 const pipe=s>0?[[5.409,3.539,-4.482],[5.391,3.469,-4.263],[5.493,3.055,-3.813],[5.646,3.024,-3.429],[5.714,3.624,-2.866],stop]:
  [[5.185,3.539,-4.482],[5.011,3.39,-4.337],[4.612,3.766,-4.29],[4.145,4.62,-4.265],[3.124,4.956,-4.271],[1.618,4.943,-4.271],[-2.889,4.943,-4.271],[-4.607,4.789,-4.275],[-4.955,3.426,-4.303],[-5.474,3.064,-3.746],[-5.693,3.006,-3.399],[-5.714,3.624,-2.866],stop]
 brake('brakePipe'+code,'Rigid brake pipe · '+code)
 // Looking toward the motor face, the LF outlet sits to the left
 // of RF. The two pipe bends are staggered to clear one another.
 const x=5.528-.117*s
 const head=s>0?[[x,7.348,-3.335],[5.36,7.45,-3.529],[5.17,7.442,-4.036],[5.56,6.498,-4.405]]:
  [[x,7.579,-3.33],[5.488,7.667,-3.496],[5.007,7.654,-4.129],[5.346,6.498,-4.405]]
 line(brakeTube,[[x,7.014,-3.329],...head,...pipe],.028,s>0?116:190,false,12)
 cyl(cast,[x,7.095,-3.329],.082,.194,'y',6)
 cyl(alloy,[pipe[0][0],3.565,-4.482],.055,.134,'y',6)
 cyl(cast,stop,.092,.184,'x',6)
 brake('brakeClip'+code,'Brake hose retaining clip · '+code)
 for(const z of [-2.649,-2.517])box(steel,[s*5.947,4.62,z],[.027,.216,.049],.009)
 box(steel,[s*5.947,4.713,-2.583],[.029,.048,.179],.007)
 brake('brakeHose'+code,'Flexible brake hose · '+code)
 line(seal,[stop,[s*6.167,4.677,-2.441],[s*6.245,4.694,-1.934],[s*6.237,4.503,-1.215],[s*6.233,4.184,-.959],[s*6.22,4.043,-.633],[s*6.703,4.125,-.406],[s*6.923,4.015,.308],[s*6.917,3.627,.934],[s*7.074,3.412,1.268],[s*7.244,3.401,1.286],[s*7.403,3.401,1.286]],.054,62,false,14)
 cyl(steel,[s*6.016,4.596,-2.568],.079,.187,'x',14)
 cyl(steel,[s*6.22,4.043,-.633],.105,.135,'y',16)
 box(cast,[s*6.22,4.043,-.418],[.16,.079,.53],.032)
 cyl(alloy,[s*7.269,3.401,1.286],.083,.181,'x',6)
}

// DSC HU/CM am3uuw00002730. Two circuits from the master, two front
// outlets above and two rear outlets on the motor side of the block.
const master=service('0411008013p3')
for(const s of S){
 const id=s>0?'masterPrimary':'masterSecondary',x=s>0?5.865:5.182
 master(id,'Brake pipe · master '+(s>0?'primary':'secondary'))
 const a=[3.514,6.343,-3.188-.196*s]
 const z=s>0?-3.166:-3.393
 const bends=s>0?[[4.23,6.498,-3.454],[4.579,7.266,-3.529],[4.646,7.803,-3.454],[5.237,7.831,-3.143],[x,7.693,z]]:
  [[4.16,6.45,-2.998],[4.737,7.089,-3.111],[5.03,7.366,-3.261],[x,7.331,z]]
 line(steel,[a,[3.762,6.339,a[2]],...bends,[x,7.013,z]],.026,62,false,12)
 cyl(alloy,a,.077,.169,'x',6)
 cyl(cast,[x,7.095,z],.082,.194,'y',6)
}
// Mazda 16-inch rear brake (280 mm disc), id0411001904h5,
// am3zzw00007511. A flexible hose bridges the fixed pipe and caliper.
const rearBrake=service('0411001904h5','chassis')
for(const s of S){
 const code=s>0?'RL':'RR',x=5.534+.318*s
 const stop=[s*5.961,3.188,-28.515]
 const across=s>0?[[6.138,7.911,-4.07],[6.102,5.773,-4.357],[5.912,4.637,-4.424],[5.826,2.175,-4.524]]:
  [[4.938,7.116,-4.197],[4.9,5.532,-4.484],[4.352,5.086,-4.511],[3.322,5.108,-4.517],[1.478,5.131,-4.492],[-2.872,5.129,-4.498],[-4.481,5.126,-4.53],[-5.113,4.491,-4.573],[-5.245,3.56,-4.53],[-5.289,2.583,-4.588],[-5.219,1.716,-4.747]]
 rearBrake('brakePipe'+code,'Rigid brake pipe · '+code)
 line(brakeTube,[[x,6.858,-2.955],[x,6.858,-2.722],[x,7.305,-2.65],[s>0?6.114:4.812,7.334,-3.062],[s>0?6.093:4.842,s>0?7.91:7.33,-3.589],...across,
  [s*5.563,1.586,-5.127],[s*5.986,1.639,-5.852],[s*6.127,1.667,-8.765],[s*6.127,1.667,-15.672],[s*6.128,1.676,-19.848],
  [s*6.116,1.722,-21.146],[s*5.731,1.744,-22.445],[s*5.589,1.825,-24.81],[s*5.556,2.011,-27.763],[s*5.58,2.483,-28.365],[s*5.68,3.188,-28.515],stop],.026,220,false,10)
 cyl(alloy,[x,6.858,-2.883],.072,.167,'z',6)
 cyl(cast,stop,.093,.191,'x',6)
 rearBrake('brakeClip'+code,'Rear brake hose clip · '+code)
 for(const d of S)box(steel,[s*5.947,3.231,-28.515+d*.066],[.027,.216,.049],.009)
 box(steel,[s*5.947,3.33,-28.515],[.029,.048,.179],.007)
 rearBrake('brakeHose'+code,'Flexible brake hose · '+code)
 line(seal,[stop,[s*6.218,3.19,-28.513],[s*6.483,3.293,-28.47],[s*6.623,3.648,-28.184],[s*6.93,3.531,-27.78],[s*7.351,3.431,-27.62],[s*7.85,3.431,-27.62]],.052,51,false,12)
 cyl(steel,[s*6.043,3.188,-28.515],.079,.193,'x',14)
 cyl(alloy,[s*7.691,3.431,-27.62],.094,.19,'x',6)
}
// Mazda BL LHD EHPAS. ESI id0614008070d3, am3uuw00004825 and
// am3uuw00002630 show the combined pipe assembly and pump-side banjo.
// In am3uuw00006911 (id061400805000) the top hose is suction (6).
// Return hose (7) joins the rigid pipe to the side of the pump unit.
// Coordinates, hose bends and fitting dimensions are visual estimates.
const steering=service('0614008070d3','chassis')
for(const s of S){
 const pressure=s>0,id=pressure?'psPressure':'psReturn'
 const b=[2.745,3.347+.092*s,-2.151-.052*s]
 steering(id,pressure?'EHPAS pressure line':'EHPAS return line',pressure?
  'Rigid line to the steering gear. The pump end has a hollow connecting bolt and sealing washers. Estimated routing.':
  'Rigid return pipe. The flexible link at the pump belongs to the pump assembly, hose 7 in am3uuw00006911. Estimated routing.')
 const lead=pressure?[[-4.388,3.871,3.793],[-4.344,3.639,3.628],[-4.356,3.411,3.365],[-4.381,3.237,3.12]]:
  [[-5.065,2.824,2.849],[-4.879,2.824,2.849],[-4.794,2.844,2.784]]
 line(steel,[...lead,[-4.662+s*.109,2.87,2.59],[-4.639+s*.11,2.799,1.72],[-4.456+s*.114,2.825,.091],
  [-4.116+s*.098,2.746,-1.266],[-3.759+s*.105,2.823,-2.117],[-3.619+s*.091,3.224,-2.332-.082*s],
  [-3.143,3.213,-2.294-s*.072],[-1.99,3.212,-2.301-s*.072],[-.866,3.192,-2.304-s*.072],[1.01,3.222,-2.312-s*.072],
  [1.948,3.283,-2.305-s*.072],[2.318,3.347+.092*s,-2.151-.052*s],b],.046,132,false,12)
 cyl(steel,[2.567,b[1],b[2]],.074,.125,'x',6)
 if(pressure){
  const boss=x=>[x,3.921,3.817]
  ring(steel,boss(-4.388),.061,.118,.128)
  part('ps')
  cyl(alloy,boss(-4.502),.095,.07,'x',22)
  for(const x of [-4.46,-4.316])ring(alloy,boss(x),.059,.104,.018)
  ring(steel,boss(-4.394),.027,.062,.225)
  cyl(alloy,boss(-4.266),.101,.086,'x',6)
 }else{
  part('ps')
  // Pump with hoses (4). The overlap at each end is hidden by a clamp.
  cyl(steel,[-5.607,4.507,3.817],.055,.248,'x',16)
  tor(alloy,[-5.642,4.507,3.817],.056,.009,'x',24)
  line(seal,[[-5.631,4.507,3.817],[-5.829,4.507,3.817],[-5.937,4.401,3.817],[-5.951,4.111,3.817],
   [-5.85,3.731,3.792],[-5.741,3.277,3.847],[-5.639,2.916,3.818],[-5.501,2.784,3.597],
   [-5.378,2.804,3.106],[-5.215,2.824,2.884],[-5.065,2.824,2.849],[-4.943,2.824,2.849]],.074,82,false,14)
  ring(seal,[-5.671,4.507,3.817],.052,.076,.017)
  ring(seal,[-4.982,2.824,2.849],.044,.076,.017)
  for(const [x,y,z] of [[-5.697,4.507,3.817],[-5.007,2.824,2.849]]){
   ring(alloy,[x,y,z],.073,.081,.077)
   box(steel,[x,y+.083,z],[.071,.041,.096],.011)
  }
 }
}
