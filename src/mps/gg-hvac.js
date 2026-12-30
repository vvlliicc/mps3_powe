// HVAC location index, US Mazdaspeed6 L3 with TC, drawing 593118482.
// Stacked heater unions and horizontal refrigerant pair follow 607956994.
// Bends, clip locations and the internal engine passages remain unmeasured.
import {T,V,S,box,cyl,line,rod,tor,grid,tau,sin,cos,mat,alloy,steel,black,seal,plastic,ivory} from '../bl/kit.js'
import {ggCoolant} from './gg-coolant.js'
const pipe=mat(0xb4b6b6,.67,.34),cap=mat(0x8cb3b4,.06,.44)
export function ggHVAC({piece}){
 const node=(k,label,n,note)=>piece(k,label,'hvac','hvac',note,{drawingRows:[n]})
 function run(k,label,from,to,pts,r,hard=false){
  const n=hard?8:7
  piece(k,label,'hvac','hvac',
   'Estimated path in the engine bay. Junctions and clearances require confirmation.',{
    drawingRows:[n],connects:[from,to],ends:[pts[0],pts.at(-1)]
   })
  line(hard?pipe:seal,pts,r,pts.length*9,false,14)
  const c=new T.CatmullRomCurve3(pts.map(V),false,'catmullrom',.43),l=c.getLength()
  for(const t of [0,1]){
   const p=d=>c.getPointAt(t+(t?-d:d)/l).toArray()
   rod(hard?steel:alloy,p(.012),p(.151),r*1.083,18)
   rod(hard?alloy:steel,p(.092),p(.136),r*1.217,hard?6:18)
  }
  return c
 }
 ggCoolant({piece})
 node('acCompressor','A/C compressor and clutch',5,'Clutch aligned to the front accessory pulley.')
 cyl(alloy,[-3.374,4.331,2.922],.389,.602,'x',32)
 for(let j=0;j<4;j++)cyl(steel,[-3.586+j*.133,4.331,2.922],.406,.034,'x',32)
 box(steel,[-3.397,4.387,3.319],[.452,.396,.183],.05)
 node('condenser','A/C condenser and receiver',6,'The condenser sits ahead of the radiator.')
 box(steel,[0,4.424,7.932],[8.194,3.814,.228],.059)
 for(let j=0;j<51;j++)box(alloy,[0,2.621+.072*j,8.063],[8.1,.018,.043])
 for(const s of S){
  cyl(alloy,[s*4.155,4.431,7.935],.116,3.941)
  for(const y of [3.264,5.582])box(steel,[s*4.325,y,7.956],[.283,.227,.155],.058)
 }
 cyl(steel,[-3.822,4.627,8.256],.132,2.637)
 for(const y of [3.661,5.613]){
  cyl(alloy,[-3.822,y,8.256],.15,.108)
  box(steel,[-3.822,y,8.107],[.186,.104,.209],.027)
 }
 for(const y of [3.419,5.801]){
  line(pipe,[[-3.822,y,8.23],[-3.982,y,8.23],[-4.133,y,8.157],[-4.155,y,8.011]],.039,22)
  cyl(alloy,[-4.155,y,8.053],.063,.076,'z',6)
 }
 cabinUnit(piece)
 node('acPorts','Evaporator line connections',3,'607956994 items 2 and 3. Insulated suction and smaller liquid pipe below the heater connections.')
 box(alloy,[-3.049,5.818,-3.568],[.696,.302,.254],.061)
 box(seal,[-3.049,5.818,-3.727],[.783,.317,.112],.055)
 for(const i of [0,1]){
  const x=i?-2.88:-3.218,r=i?.045:.085
  cyl(steel,[x,5.818,-3.422],r+.033,.174,'z',20)
  tor(seal,[x,5.818,-3.369],r+.023,.016)
  cyl(steel,[x+(i?.099:.138),5.89,-3.399],.041,.103,'z',6)
 }
 node('heaterPorts','Heater matrix connections',3,'607956994 item 1. Two vertically spaced heater pipes above the refrigerant coupling. Flow direction is estimated.')
 for(const y of [6.167,6.532]){
  box(black,[-2.741,y,-3.729],[.391,.338,.143],.071)
  cyl(alloy,[-2.741,y,-3.638],.083,.652,'z',20)
  tor(seal,[-2.741,y,-3.645],.117,.028)
  tor(alloy,[-2.741,y,-3.331],.084,.008)
 }
 run('heaterFeed','Heater hose · head side','heaterPorts','head',[
  [-2.741,6.167,-3.366],[-2.741,6.167,-3.046],[-2.856,6.214,-2.522],[-3.164,6.359,-1.721],[-3.302,6.231,-1.044],[-3.272,6.194,-.477]
 ],.087)
 run('heaterReturn','Heater hose · engine return side','heaterPorts','block',[
  [-2.741,6.532,-3.366],[-2.741,6.532,-3.081],[-2.492,6.562,-2.546],[-2.813,6.753,-2.062],[-2.818,6.737,-1.657],[-3.042,5.779,-1.431],[-3.114,5.216,-.694],[-3.009,5.152,-.21]
 ],.087)
 const suction=run('acLow','A/C suction line and insulated hose','acPorts','acCompressor',[
  [-3.218,5.818,-3.361],[-3.218,5.818,-3.106],[-3.642,6.332,-2.743],[-3.802,7.246,-2.003],[-3.939,7.797,-1.361],[-4.137,7.837,-.678],[-4.59,7.891,.463],[-5.378,7.83,1.624],[-5.878,7.416,2.475],[-5.92,7.308,3.251],[-5.73,7.231,4.239],[-5.191,6.894,4.996],[-4.084,5.863,5.205],[-3.471,4.689,3.94],[-3.428,4.477,3.37]
 ],.085,true)
 line(seal,Array.from({length:42},(_,i)=>suction.getPointAt(.212+i*.012).toArray()),.109,96,false,15)
 for(const t of [.211,.704]){
  const at=d=>suction.getPointAt(t+d).toArray()
  rod(pipe,at(-.016),at(.017),.122,20)
  for(const d of [-.011,.011])rod(steel,at(d),at(d+.002),.127,20)
 }
 const [x,y,z]=suction.getPointAt(.21).toArray()
 cyl(steel,[x,y+.101,z],.057,.199)
 cyl(cap,[x,y+.212,z],.091,.109,'y',10)
 run('acHigh','A/C discharge line to condenser','acCompressor','condenser',[
  [-3.273,4.295,3.351],[-3.273,4.295,3.746],[-3.656,4.296,4.471],[-4.089,4.443,5.694],[-4.842,4.395,6.217],[-5.479,4.119,6.298],[-5.863,4.106,6.802],[-5.889,4.091,7.731],[-5.631,4.098,8.325],[-4.466,4.097,8.374],[-4.137,4.161,8.021]
 ],.061,true)
 const liquid=run('acLiquid','A/C liquid line to evaporator','condenser','acPorts',[
  [-4.155,5.077,8.022],[-4.345,5.126,8.381],[-5.558,5.125,8.313],[-5.86,5.17,7.733],[-5.883,5.153,6.704],[-5.399,5.148,6.119],[-4.734,5.17,5.487],[-4.433,5.317,4.148],[-4.401,6.222,3.754],[-4.413,7.364,3.143],[-4.067,7.752,2.739],[-4.093,7.726,1.911],[-3.882,7.62,.521],[-3.718,7.584,-.638],[-3.516,7.366,-1.506],[-3.323,6.59,-2.628],[-3.205,6.032,-2.813],[-2.88,5.818,-3.026],[-2.88,5.818,-3.35]
 ],.045,true)
 const valve=liquid.getPointAt(.283).toArray()
 const up=d=>[valve[0],valve[1]+d,valve[2]]
 rod(pipe,valve,up(.186),.044)
 rod(steel,up(.095),up(.136),.066,6)
 rod(cap,up(.135),up(.226),.068,10)
}
// Finned horizontal exchangers stack as shown in 608014645. Leaving the
// case open at its service side makes both matrices visible in HVAC view.
const resin=mat(0x30363c,.09,.49),pad=mat(0x15191c,.01,.78),board=mat(0x607476,.18,.31)
function cabinUnit(piece){
 const unit=(id,label,rows,note,ref='acUnit',extra={})=>piece(id,label,'hvac',ref,note,{drawingRows:rows,...extra})
 function pipeRun(id,label,rows,note,from,to,pts,r){
  unit(id,label,rows,note,'acUnit',{connects:[from,to],ends:[pts[0],pts.at(-1)]})
  line(pipe,pts,r,pts.length*8,false,16)
  for(const i of [0,1]){
   const a=V(i?pts.at(-1):pts[0]),v=V(i?pts.at(-2):pts[1]).sub(a).normalize()
   const p=d=>a.clone().addScaledVector(v,d).toArray()
   rod(steel,p(.024),p(.141),r+.014,16)
   rod(alloy,p(.038),p(.101),r+.03,16)
  }
 }
 for(const hot of [true,false]){
  const y=hot?5.791:4.995,depth=hot?1.599:1.931,h=hot?.281:.367,z=-5.882
  unit(hot?'heaterCore':'evaporator',hot?'Heater core and end tanks':'Evaporator and headers',[hot?17:29],
   '608014645. '+(hot?'Above the evaporator.':'Below the heater core.')+' Fin count, tank shape and passages are estimated.')
  box(steel,[0,y,z],[2.684,h-.018,depth],.064)
  for(const s of S){
   box(pipe,[1.379*s,y,z],[.194,h+.042,depth+.033],.075)
   box(alloy,[0,y,z+s*depth*.486],[2.726,h+.027,.053])
   for(const t of S)box(steel,[1.336*s,y+t*h*.41,z],[.046,.073,depth+.037])
  }
  for(let i=0;i<41;i++)box(alloy,[(i-20)*.064,y,z],[.019,h,depth-.061])
  for(let i=0;i<10;i++)box(pipe,[0,y,z+depth*(i-4.5)*.098],[2.654,h+.017,.014])
 }
 for(const top of [false,true]){
  const y=top?6.532:6.167,z=top?-6.287:-5.375
  pipeRun(top?'heaterUpper':'heaterLower','Heater core tube · '+(top?'upper':'lower'),[17],
   '607956994 and 608014645. Port order on the engine is unresolved.','heaterPorts','heaterCore',
   [[-2.741,y,-3.902],[-2.741,y,-4.134],[top?-2.689:-2.509,y-.091,-4.532],[top?-2.568:-2.267,5.874,z+.329],[top?-2.305:-2.003,5.791,z],[-1.782,5.791,z],[-1.424,5.791,z]],.073)
 }
 unit('acValve','Expansion valve, seals and retainer',[],'607599738. Two external connections, two evaporator connections and four seal rings. Internal needle omitted.','acValve')
 box(alloy,[-2.104,5.027,-5.376],[.469,.312,.852],.049)
 cyl(steel,[-2.105,5.026,-5.828],.192,.133,'z',32)
 cyl(alloy,[-2.105,5.026,-5.899],.151,.041,'z',32)
 box(pad,[-2.107,4.832,-5.39],[.557,.092,.906],.036)
 for(const s of S){
  box(steel,[-2.104,5.021+s*.167,-5.39],[.551,.044,.956],.018)
  cyl(steel,[-2.131,5.027,-5.387+s*.326],.046,.622,'x',6)
  for(const hz of [-5.539,-5.215])tor(seal,[-2.104+s*.244,5.027,hz],hz< -5.4?.093:.068,.014,'x',20)
 }
 for(const low of [false,true]){
  const x=low?-3.218:-2.88,z=low?-5.539:-5.215,r=low?.077:.047
  pipeRun(low?'acOutlet':'acInlet',low?'Suction pipe · expansion valve to firewall':'Liquid pipe · firewall to expansion valve',[19],
   'Paired outlet pipe in 608014645. Bends are illustrative.','acPorts','acValve',
   [[x,5.818,-3.631],[x,5.818,-4.129],[x,5.677,-4.568],[x,5.166,z+.246],[x+.146,5.027,z],[-2.563,5.027,z],[-2.281,5.027,z]],r)
  pipeRun(low?'evapOutlet':'evapInlet',low?'Evaporator outlet to valve':'Expansion valve to evaporator',[20,29],
   'Valve-to-core interface, 607599738. Port spacing is estimated.','acValve','evaporator',
   [[-1.933,5.027,z],[-1.706,5.027,z],[-1.411,5.027,z]],r)
 }
 // 608042581 dimensions are measured from the rear face of the header,
 // along the core face. Clamp datum 60 mm, thermistor datum 40 mm.
 unit('evapSensor','Evaporator temperature sensor and clamp',[27,28],'608042581. Clamp at 60 mm and sensor at 40 mm from the header edge. Clamp depth and pin assignment unverified.')
 const edge=-5.882-1.931/2-.0165
 for(const [x,d] of [[.117,.6],[.646,.4]]){
  cyl(board,[x,5.215,edge+d],.041,.114)
  box(black,[x,5.229,edge+d],[.081,.065,.114],.02)
 }
 line(seal,[[.646,5.247,edge+.4],[.624,5.251,edge+.714],[.224,5.253,edge+.809],[.117,5.25,edge+.6],[.117,5.232,edge+.169],[.19,5.253,-7.034],[.965,5.253,-7.221]],.019,50,false,10)
 box(ivory,[.966,5.253,-7.236],[.162,.13,.199],.028)
 unit('acCase','A/C case, drip tray and outlet grilles',[24,25,26],'608014645. Partial cutaway with the two matrices stacked over the tray. Sealing surfaces are illustrative.')
 box(resin,[0,4.593,-5.938],[3.394,.126,2.487],.058)
 box(black,[0,4.676,-5.942],[3.148,.114,2.361],.053)
 for(const s of S){
  box(resin,[s*1.616,5.563,-6.953],[.123,1.982,.462],.052)
  box(resin,[s*1.616,5.563,-4.861],[.123,1.982,.359],.057)
  box(resin,[s*1.61,6.36,-5.936],[.17,.262,2.494],.053)
  for(const z of [-6.457,-5.838])box(black,[s*1.352,4.786,z],[.377,.195,.18],.047)
  box(black,[s*1.578,4.774,-5.962],[.223,.18,2.387],.059)
  for(const z of [-6.551,-5.138])box(resin,[s*1.422,5.605,z],[.344,.193,.195],.053)
  box(resin,[s*.764,6.374,-5.394],[1.485,.105,.638],.05)
  for(let i=0;i<9;i++)box(black,[s*.764+(i-4)*.151,6.449,-5.394],[.05,.08,.541])
  for(const z of [-4.765,-6.975]){
   cyl(steel,[s*1.579,4.536,z],.052,.125,'y',6)
   box(plastic,[s*1.402,5.548,z],[.449,.139,.116],.054)
  }
 }
 for(const y of [5.416,6.381])box(plastic,[0,y,-7.115],[3.366,.173,.132],.044)
 box(resin,[0,5.549,-4.738],[3.236,1.866,.088],.038)
 box(black,[0,6.424,-6.334],[3.104,.096,.505],.034)
 for(const x of [-1.415,-.586,.586,1.415])box(plastic,[x,6.43,-5.944],[.071,.119,1.622])
 // Drain tube leaves the low point of the pan through the toe-board.
 unit('acDrain','Condensate drain and floor seal',[24,30,31],'A/C case lower tray. Drain exit and floor opening are illustrative.')
 line(seal,[[-1.252,4.617,-5.175],[-1.252,4.406,-5.175],[-1.308,4.007,-4.827],[-1.406,3.624,-4.537]],.074,28,false,14)
 cyl(black,[-1.252,4.493,-5.175],.115,.183)
 tor(black,[-1.29,4.14,-4.948],.108,.04,[.841,0,0])
 airDelivery(unit)
}
function airDelivery(unit){
 const x=-4.813,z=-6.437
 unit('blower','Blower case and intake door',[4,5,6,7,8,9],'593315853. Passenger side split casing, intake door and actuator. Open side for inspection.','blower')
 cyl(black,[x,4.414,z],1.052,.124,'y',44)
 for(const y of [4.512,5.621]){
  tor(resin,[x,y,z],1.038,.065,'y',42)
  for(const s of S)box(plastic,[x+s*1.033,y,z],[.123,.229,.28],.044)
 }
 for(const s of S){
  grid(resin,25,2,(u,v)=>{
   const a=.27+u*2.024
   return [x+s*1.035*sin(a),4.514+1.106*v,z+1.035*cos(a)]
  })
  box(resin,[x+s*1.001,6.013,z],[.115,.868,2.082],.055)
  for(let j=0;j<6;j++)box(black,[x+s*1.065,6.015,z+(j-2.5)*.347],[.068,.814,.057])
 }
 box(black,[x,6.336,z],[1.964,.062,1.729],.027,[.067,0,0])
 cyl(plastic,[x,6.373,z+.624],.061,2.224,'x',18)
 box(black,[x-1.146,6.114,z+.535],[.203,.548,.407],.089)
 cyl(ivory,[x-1.25,6.34,z+.618],.105,.086,'x')
 unit('blowerFilter','Cabin air filter and access cover',[1,2],'593315853. The filter slides above the blower wheel. Pleat count is illustrative.','blower')
 box(ivory,[x,5.83,z],[1.942,.182,1.905],.033)
 for(let i=0;i<24;i++)box(pipe,[x+(i-11.5)*.077,5.831,z],[.019,.222,1.907])
 box(black,[x,5.832,z-1.014],[2.106,.31,.143],.065)
 for(let i=0;i<3;i++)box(resin,[x,5.828+(i-1)*.079,z-1.092],[1.616,.026,.044])
 unit('blowerMotor','Blower motor and impeller',[3],'593315853. Squirrel-cage rotor below the filter. Blade pitch and fasteners estimated.','blower')
 cyl(steel,[x,4.272,z],.494,.449,'y',28)
 cyl(black,[x,4.105,z],.432,.177,'y',24)
 cyl(plastic,[x,4.569,z],.866,.079,'y',42)
 cyl(black,[x,4.951,z],.303,.812)
 tor(plastic,[x,5.432,z],.819,.046,'y',44)
 for(let j=0;j<37;j++){
  const t=j*tau/37
  box(resin,[x+.811*sin(t),4.996,z+.811*cos(t)],[.041,.859,.14],0,[0,t+.397,0])
 }
 for(let j=0;j<3;j++){
  const a=j*tau/3,px=x+.744*sin(a),pz=z+.744*cos(a)
  cyl(plastic,[px,4.327,pz],.143,.136)
  cyl(alloy,[px,4.242,pz],.065,.081,'y',6)
 }
 unit('acDucts','Blower transfer duct and side outlets',[1,11,22],'608014645. Passenger blower feeds the central case. Side branches descend towards the footwells.')
 box(resin,[-2.688,4.602,-6.46],[2.244,.606,1.033],.152)
 for(const u of [-3.686,-1.84])box(black,[u,4.602,-6.46],[.141,.724,1.089],.064)
 for(const s of S){
  box(resin,[s*1.576,5.924,-7.261],[.664,.483,.349],.129)
  box(plastic,[s*1.897,5.279,-7.344],[.552,1.711,.413],.132,[0,0,s*.273])
  box(black,[s*2.123,4.466,-7.366],[.736,.247,.504],.111)
  box(pad,[s*2.123,4.372,-7.356],[.563,.085,.375],.041)
 }
 unit('acControls','Mode drive, mix actuator and power transistor',[5,6,7,8,9,10,12,13,14,15,16],'Linkages on the A/C case and speed control at the blower duct. Motor wiring and linkage travel unverified.')
 for(const i of [0,1]){
  const y=5.463+i*.614,d=-6.376+i*.846
  box(black,[1.698,y,d],[.284,.677,.806],.113)
  cyl(ivory,[1.855,y,d],.221,.1,'x',28)
  cyl(steel,[1.913,y,d],.069,.041,'x',6)
  rod(ivory,[1.911,y+.127,d],[1.911,y-.198,d+.421],.046)
  for(const s of S)cyl(plastic,[1.846,y+s*.249,d+.294],.042,.127,'x',6)
 }
 line(steel,[[1.915,5.264,-5.952],[1.919,5.315,-5.563],[1.919,5.68,-5.414],[1.914,5.881,-5.111]],.026,16)
 box(steel,[-2.82,4.942,-6.443],[.494,.146,.323],.04)
 box(black,[-2.82,5.052,-6.443],[.306,.131,.212],.039)
 unit('rearHeat','Rear heat ducts · left and right',[4],'593118482. Pair of illustrated floor runs. Floor clips and carpet clearance unverified.','hvac')
 for(const s of S){
  // Four open walls with a flared register, alongside the tunnel.
  const path=[[1.238,4.679,-7.021,.246,.139],[1.295,4.536,-7.564,.257,.153],[1.786,4.315,-8.642,.274,.144],[2.037,4.115,-10.245,.297,.123],[2.076,4.109,-14.379,.296,.131],[2.161,4.114,-14.647,.438,.132],[2.273,4.107,-15.153,.529,.154]]
  for(const side of S){
   grid(plastic,path.length-1,1,(u,v)=>{
    const [x,y,z,w,h]=path[Math.round(u*(path.length-1))]
    return [s*x+side*w,y+(2*v-1)*h,z]
   })
   grid(resin,path.length-1,1,(u,v)=>{
    const [x,y,z,w,h]=path[Math.round(u*(path.length-1))]
    return [s*x+(2*v-1)*w,y+side*h,z]
   })
  }
  for(const j of [-1,0,1])box(black,[s*2.273+j*.269,4.107,-15.042],[.042,.322,.245])
 }
}

// Installation openings in the GG sheet and sound pads. Each receptacle
// overlaps the lip around its slot while its pipes clear all three layers.
// The workshop view supplies the pattern, not these aperture dimensions.
export function ggFirewall(iron,ink,z){
 const cuts=[
  [-3.374,-2.724,5.684,5.952],
  [-2.876,-2.606,6.032,6.302],
  [-2.876,-2.606,6.397,6.667]
 ]
 function bands(a,b,y,top,draw){
  for(const [x1,x2,y1,y2] of cuts){
   if(y1>y)draw(a,b,y,y1)
   draw(a,x1,y,y2)
   draw(x2,b,y,y2)
   y=y2
  }
  draw(a,b,y,top)
 }
 // Narrow centre section, with two uninterrupted wings either side.
 const left=-3.491,right=-2.467
 for(const [a,b] of [[-7.1445,left],[right,7.1445]])box(iron,[(a+b)/2,6.91,z],[b-a,2.604,.146])
 bands(left,right,5.608,8.212,(a,b,c,d)=>box(iron,[(a+b)/2,(c+d)/2,z],[b-a,d-c,.146]))
 const skin=(a,b,c,d)=>grid(ink,Math.ceil((b-a)*5.2),Math.ceil((d-c)*8),(u,v)=>{
  const x=a+(b-a)*u
  return [x,c+(d-c)*v,z+.079+.045*sin(20*Math.PI*(x/13.81+.5))**2]
 })
 skin(-6.905,left,5.803,7.953)
 skin(right,6.905,5.803,7.953)
 bands(left,right,5.803,7.953,skin)
 // Trim the passenger-side second pad around the union plate.
 for(const s of S)for(const [a,b] of (s>0?[[1.509,5.991]]:[[1.509,-right],[-left,5.991]])){
  grid(ink,Math.ceil((b-a)*6),14,(t,v)=>{
   const x=a+t*(b-a),u=(x-1.509)/4.482
   return [s*x,5.69+1.001*v-.307*u,z+.117+.026*sin(23*u)]
  })
 }
}
