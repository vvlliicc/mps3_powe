// Mazda3 MPS BL MZR 2.3 DISI Turbo. The drawings identify the fittings.
// Paths and the orientation of the small external hoses are reconstructed.
// A joint is defined exactly once: the port, sleeve and band share its axis.
import {T,V,S,pi,sin,cos,mat,parts,part,put,alloy,steel,black,seal,box,ball,cyl,rod,tor,line} from './kit.js'
import {mazda} from './bodybook.js'
const esi=k=>mazda+'esicont/srvc/html/'+k+'.html'
const section={heater:'id071100800200',ac:'id071100803000',gear:'id0515l18006l4',hydro:'id0510008013c4',rad:'id011209801400',thermo:'id011209801200',neck:'id011209800100',tank:'id011209801000',inlet:'id0113d7800400',cooler:'id011106800800',egr:'id0116f3801000'}
const alu=mat(0xb6bab9,.62,.407),patina=mat(0x898c86,.48,.477),nylon=mat(0x2c3031,.064,.453),band=mat(0xb6b7ad,.73,.316),cap=mat(0x646767,.48,.44),poly=mat(0xc4cece,.016,.385)
const hoseRubber=mat(0x202226,.045,.594),lineRubber=mat(0x202224,.03,.56)
const h=' 3D-routing and fitting shapes are approximate.'
const add=(id,title,does,ref='neck')=>{
  part(id,title,does,'base')
  Object.assign(parts[id],{does:does+h,doc:esi(section[ref]),search:({ac:'AC AC refrigerant ',gear:'A26M-R shift gearbox ',hydro:'clutch hydraulics '}[ref]||'coolant coolant cooling hose water hose ')+title+' '+does})
}
const base=(id,p,q,m=alu)=>({id,p,q,m})
function ferrule(p,dir,r,w,metal,clip=false){
 const n=dir.clone().normalize(),at=(k=0,z=0)=>V(p).addScaledVector(n,k).addScaledVector(up,z).toArray()
 const up=Math.abs(n.y)<.92?new T.Vector3(0,1,0):new T.Vector3(0,0,1)
 up.addScaledVector(n,-up.dot(n)).normalize()
 rod(metal,at(-w*.5),at(w*.5),r,24)
 if(clip){
  const side=new T.Vector3().crossVectors(n,up)
  for(let s of S){
   const a=V(at(0,r*.94)).addScaledVector(side,s*r*.124)
   const b=V(at(0,r*1.28)).addScaledVector(side,s*r*.205)
   rod(metal,a.toArray(),b.toArray(),.108*r,8)
   rod(metal,b.clone().addScaledVector(n,-w*.39).toArray(),b.clone().addScaledVector(n,w*.39).toArray(),.115*r,8)
  }
 }
}
export const coolingLinks=[]
const tinted=[]
export function tintCoolant(on){
 for(const [m,original,tint] of tinted){
  if(on){m.color.set(tint);m.emissive.set(tint);m.emissiveIntensity=.234}
  else{m.color.copy(original);m.emissive.setHex(0);m.emissiveIntensity=0}
 }
}
function run(id,name,a,b,bends,r,ref,info,metal=false){
 const coords=[a.q,...bends,b.q],curve=new T.CatmullRomCurve3(coords.map(V),false,'centripetal')
 const points=[]
 for(const [e,other] of [[a,coords[1]],[b,coords.at(-2)]]){
  const n=V(other).sub(V(e.q)).normalize()
  const at=t=>V(e.q).addScaledVector(n,t*r).toArray()
  part(e.id)
  rod(e.m,e.p,at(-.22),r*.862,24,r*.806)
  rod(e.m,at(-.43),at(1.24),r*.809,24)
  ferrule(at(-.495),n,r*1.012,r*.264,e.m)
  if(e.id==='radiator'||e.id==='waterNeck'||e.id==='thermo')rod(e.m,e.p,at(-.65),r*1.32,25,r*.97)
  points.push({part:e.id,seat:e.q,axis:n.toArray(),base:e.p})
 }
 add(id,name,info,ref)
 const p=parts[id]
 p.ends=[a.id,b.id];p.coolantLine=true;p.medium=({gear:'cable',hydro:'hydraulic clutch',ac:'refrigerant'})[ref]||'coolant'
 const tint=['heaterA','acLines','selectCable','hoses','tbWaterA','waterFeed','bottleVent','oilThermo'].includes(id)?0xff9343:['acLiquid','clutchPipe','bottleLower'].includes(id)?0x88d593:id==='clutchSupply'?0xd296ff:0x3bccef
 const rubber=(metal?cap:r>.12?hoseRubber:lineRubber).clone()
 tinted.push([rubber,rubber.color.clone(),tint])
 put(rubber,new T.TubeGeometry(curve,Math.max(38,coords.length*10),r,r>.12?24:16,false))
 for(const e of points){
  let n=V(e.axis),at=t=>V(e.seat).addScaledVector(n,t*r).toArray()
  // The sleeve seats over the rigid pipe. Both sealing lands are modelled.
  rod(rubber,at(-.055),at(.29),r*1.028,24)
  ferrule(at(.178),n,r*1.052,r*.112,rubber)
  ferrule(at(.718),n,r*1.075,r*.574,metal?alu:band,true)
  ferrule(at(1.19),n,r*1.031,r*.064,rubber)
 }
 coolingLinks.push({id,name,points,coords,r,source:section[ref],medium:p.medium})
}
add('waterNeck','Coolant outlet housing','At the end of the head near the high-pressure pump. The upper radiator hose connects here.')
box(patina,[1.626,5.913,1.445],[.204,.856,1.342],.091)
box(alu,[1.871,5.942,1.398],[.574,.675,1.162],.229)
cyl(patina,[2.079,5.993,1.507],.324,.948,'z',36)
for(let s of S){
 cyl(steel,[1.784,5.959+.271*s,1.457-.477*s],.121,.161,'x',20)
 cyl(band,[1.892,5.959+.271*s,1.457-.477*s],.094,.112,'x',6)
}
cyl(alu,[2.061,5.962,2.019],.292,.244,'z',32)
add('thermo','Thermostat housing','Lower hose fitting. Mazda 01-12, figure am6xuw00002305.','thermo')
box(patina,[-3.193,5.279,2.422],[.798,.819,.261],.121)
cyl(alu,[-3.181,5.269,2.61],.35,.424,'z',32)
tor(patina,[-3.181,5.269,2.521],.34,.044,'z',32)
for(let s of S)cyl(steel,[-3.19+s*.278,5.252+s*.286,2.549],.081,.145,'z',6)
rod(patina,[-3.279,5.298,2.375],[-3.112,4.538,2.209],.192,24,.125)
add('waterRail','Coolant bypass pipe','Branch to the throttle heater, oil cooler. Connections are approximate.','cooler')
line(patina,[[-1.197,3.276,3.033],[-.84,3.24,3.166],[.7,3.258,3.171],[1.531,3.269,3.062],[2.531,3.449,2.858],[3.14,4.14,2.544],[3.349,4.794,2.198],[3.22,5.592,1.793],[2.716,5.844,.937],[2.362,5.797,-.843],[1.435,5.109,-1.457]],.116,72,false,16)
// A ferrule bridges the angled take-off and the open end of the bypass tube.
rod(patina,[1.56,5.204,-1.375],[1.422,5.051,-1.463],.123,24,.093)
for(let x of [-.709,.866]){
 box(steel,[x,3.39,2.842],[.154,.136,.758],.046,[.25,0,0])
 cyl(band,[x,3.313,3.211],.081,.083,'z',6)
}
run('hoses','Upper radiator hose',
 base('radiator',[4.444,3.856,5.814],[4.444,3.856,5.235],nylon),
 base('waterNeck',[2.062,5.962,1.924],[2.085,5.964,2.251]),
 [[4.444,3.856,4.853],[4.226,3.935,4.494],[3.546,4.654,4.338],[3.312,4.968,3.997],[3.273,5.258,3.221],[3.268,5.439,2.604],[2.861,5.709,2.264],[2.467,5.874,2.452],[2.191,5.977,2.48]],.188,'rad','Radiator and cylinder head outlet. Item 3 on am3uuw00006089.')
run('hoseLower','Lower radiator hose',
 base('radiator',[-4.696,2.965,5.836],[-4.696,2.965,5.367],nylon),
 base('thermo',[-3.28,5.257,2.697],[-3.326,5.171,3.079]),
 [[-4.696,2.965,4.997],[-4.538,2.991,4.617],[-4.101,3.092,4.219],[-3.847,3.747,4.154],[-3.591,4.364,4.223],[-3.502,4.965,4.044],[-3.495,5.115,3.596],[-3.403,5.127,3.314]],.169,'thermo','Connects the radiator to the thermostat housing. In am3uuw00006089 and am6xuw00002305 this is item 2.')
part('hoseLower')
rod(steel,[-4.519,3.005,4.521],[-4.14,3.082,4.214],.195,24)
box(steel,[-4.417,2.82,4.433],[.336,.183,.487],.056,[0,-.746,0])
cyl(alu,[-4.475,2.702,4.472],.095,.094,'y',6)
// The two small heater spigots sit on the front of the throttle casting.
// They end at x=1.711, not at the electrical connector below the motor.
run('tbWaterA','Throttle body heating · to head outlet',
 base('throttle',[1.671,4.551,3.932],[1.711,4.64,4.245]),
 base('waterNeck',[1.962,6.025,1.81],[1.809,6.118,2.106]),
 [[1.717,4.648,4.391],[1.76,4.754,4.533],[1.927,5.119,4.52],[2.065,5.721,4.105],[1.878,6.082,3.694],[1.566,6.405,3.432],[1.386,6.611,3.149],[1.665,6.527,2.878],[1.75,6.298,2.571],[1.764,6.18,2.229]],.072,'inlet','Upper of two throttle body hoses. The other end is shown at the outlet. Verify the port and bends on the car.')
run('tbWaterB','Throttle body heating · to pipe',
 base('throttle',[1.664,4.155,3.925],[1.711,4.082,4.245]),
 base('waterRail',[.793,3.259,3.166],[.803,3.264,3.467],patina),
 [[1.728,4.065,4.389],[1.618,4.056,4.654],[1.216,4.011,4.722],[.894,3.658,4.529],[.803,3.339,4.062],[.81,3.277,3.701]],.072,'inlet','Lower hose on the throttle body. Port assignments need verification.')
run('bottleVent','Reservoir · radiator vent hose',
 base('coolant',[-4.931,6.89,2.88],[-4.931,6.89,3.298],poly),
 base('radiator',[.753,6.019,5.847],[.753,6.019,5.422],nylon),
 [[-4.931,6.89,3.462],[-4.754,6.881,4.147],[-4.681,6.796,4.91],[-4.391,6.791,5.243],[-3.39,6.918,5.309],[-2.76,6.53,5.263],[-.327,6.26,5.214],[.418,6.127,5.135],[.651,6.048,5.092],[.753,6.019,5.233]],.071,'rad','From the top of the reservoir to the radiator. Item 1 on am3uuw00006089.')
run('bottleReturn','Reservoir · to the outlet housing',
 base('coolant',[-4.695,6.873,2.886],[-4.695,6.873,3.275],poly),
 base('waterNeck',[2.058,6.169,1.563],[2.289,6.479,1.604]),
 [[-4.69,6.865,3.465],[-4.399,6.782,4.392],[-3.539,7.145,4.963],[-2.636,6.828,4.952],[-1.513,6.55,4.954],[.557,6.491,4.878],[1.015,6.572,4.51],[1.047,6.721,3.881],[1.35,6.98,3.219],[2.284,6.756,2.32],[2.379,6.646,1.717]],.073,'tank','Small line to the outlet housing. In am3uuw00006088 shows the reservoir connection. The far end is reconstructed.')
run('bottleLower','Reservoir · lower hose',
 base('coolant',[-4.856,6.244,1.444],[-4.306,6.161,1.463],poly),
 base('waterRail',[-1.143,3.272,3.04],[-1.212,3.106,3.343],patina),
 [[-4.242,6.166,1.509],[-4.363,6.231,2.645],[-4.155,5.666,3.484],[-3.809,5.155,4.235],[-3.958,4.297,4.661],[-3.864,3.876,4.977],[-3.421,3.416,4.926],[-2.499,3.314,4.081],[-1.557,3.102,3.86],[-1.289,3.062,3.525]],.126,'tank','Larger reservoir port. Verify the opposite end.')
run('oilThermo','Heat exchanger · to thermostat',
 base('oilHX',[-1.882,3.49,2.887],[-2.11,3.485,3.148]),
 base('thermo',[-3.016,5.388,2.636],[-3.109,5.603,3.058]),
 [[-2.241,3.474,3.24],[-2.691,3.404,3.422],[-3.113,3.563,3.706],[-3.259,3.891,3.813],[-3.271,4.457,3.818],[-3.212,4.796,3.627],[-3.084,5.077,3.331],[-3.088,5.584,3.318]],.076,'cooler','Coolant hose between thermostat and oil cooler.')
run('oilPipe','Heat exchanger · to pipe',
 base('oilHX',[-1.68,3.542,2.887],[-1.541,3.441,3.161]),
 base('waterRail',[-1.115,3.263,3.036],[-1.098,3.348,3.293]),
 [[-1.453,3.442,3.307],[-1.332,3.462,3.505],[-1.165,3.462,3.541],[-1.096,3.409,3.435]],.085,'cooler','Second coolant connection. Oil galleries are separate.')
part('egr')
box(patina,[1.705,5.573,-1.304],[.386,.514,.607],.097)
rod(patina,[1.56,5.631,-.672],[1.707,5.516,-1.379],.169,19)
run('waterFeed','Turbo · coolant feed',
 base('turbo',[-.47,4.735,-2.305],[-.365,4.497,-2.328]),
 base('waterRail',[1.435,5.109,-1.457],[1.384,4.861,-1.489]),
 [[-.309,4.328,-2.27],[-.208,4.273,-1.757],[.734,4.248,-1.832],[1.184,4.317,-1.773],[1.344,4.644,-1.527]],.077,'inlet','Coolant pipe No. 31 in figure am3zzw00012023. Fitting and seal are approximate.',true)
run('waterBack','Turbo · coolant return',
 base('turbo',[-.733,4.804,-2.66],[-.733,4.788,-2.975]),
 base('egr',[1.746,5.475,-1.398],[1.846,5.402,-1.765]),
 [[-.732,4.75,-3.158],[-.329,4.408,-3.526],[1.157,4.154,-3.263],[1.793,4.354,-2.658],[1.893,4.675,-2.041],[1.861,5.191,-1.816]],.082,'inlet','Coolant pipe No. 27 on am3zzw00012023. Showing the EGR. The run behind the engine is simplified.',true)
part('turbo')
for(const entry of coolingLinks.slice(-2)){
 const j=entry.points[0],n=V(j.axis),q=V(j.seat)
 rod(band,q.clone().addScaledVector(n,-.136).toArray(),q.addScaledVector(n,-.061).toArray(),.113,6)
}
part('waterBolt')
rod(steel,[.734,4.248,-1.832],[.734,4.548,-1.832],.069,16)
tor(band,[.734,4.248,-1.832],.085,.021,'x',20)


// The 07-11 LHD unit has two heater couplings and two A/C ports.
// Separate metal spigots are part of their hosts even with the lines hidden.
function core(id,x,y,z,w,h,t,ref,title){
 add(id,title,'Heat exchanger in the HVAC case behind the firewall.',ref)
 box(patina,[x,y,z],[w,h,t],.06)
 for(const s of S)box(nylon,[x+s*w*.49,y,z],[.178,h+.085,t+.07],.067)
 for(let i=1;i<30;i++)box(alu,[x,y-h*.5+h*i/30,z+t/2],[w-.17,.025,.069])
}
core('heaterCore',.538,5.518,-6.28,2.11,1.778,.433,'heater','Heater core · heater')
for(const s of S){
 let y=5.628+s*.177,x=.749+s*.18
 line(alu,[[.538+s*.969,5.817,-6.218],[.538+s*.969,5.874,-5.98],[x,y,-5.647],[x,y,-4.973]],.103,24)
 cyl(nylon,[x,y,-5.364],.217,.116,'z',24)
 cyl(poly,[x,y,-5.076],.144,.269,'z',18)
}
run('heaterA','Heater · hose to head outlet',base('heaterCore',[.929,5.805,-5.053],[.929,5.805,-4.833]),base('head',[1.456,6.103,-.776],[1.691,6.164,-1.375]),
 [[1.116,5.899,-4.008],[1.491,6.086,-2.358],[1.679,6.18,-1.533]],.119,'heater','Two connections at the firewall. Mazda 07-11 shows the retaining clips. Engine end is approximate.')
run('heaterB','Heater · hose to water pipe',base('heaterCore',[.569,5.451,-5.052],[.569,5.451,-4.831]),base('waterRail',[2.362,5.797,-.843],[2.334,5.644,-1.136]),
 [[.572,5.45,-4.446],[.788,5.497,-4.165],[1.358,5.249,-3.761],[2.021,4.843,-3.066],[2.459,4.799,-2.199],[2.421,5.139,-1.732]],.11,'heater','Second heater core line. Route to engine pipe is approximate.')
core('evaporator',-.647,5.532,-7.136,2.81,2.22,.693,'ac','A/C evaporator')
add('txv','Expansion valve A/C','Where the two pipes join the evaporator.','ac')
parts.txv.doc=esi('id071100800400')
box(alu,[-1.747,5.726,-5.272],[.556,.723,.459],.045)
for(let s of S){
 const y=5.691+s*.161
 line(alu,[[-1.942,y,-6.893],[-1.73,y,-6.484],[-1.747,y,-5.415]],s>0?.116:.068,16)
 cyl(band,[-1.747+.174*s,5.701,-5.007],.049,.121,'z',6)
}
add('drier','Receiver-drier','Next to the condenser. Mazda 07-11, item 8.','ac')
parts.drier.doc=esi('id071100801700')
cyl(alu,[-4.948,4.464,6.499],.189,2.66,'y',28)
for(let y of [3.361,5.29])rod(steel,[-4.951,y,6.499],[-4.633,y,6.499],.119)
run('acLines','A/C · discharge hose HI',base('acComp',[-3.19,3.369,3.081],[-3.219,3.456,3.41]),base('condenser',[-3.576,3.855,6.53],[-3.572,3.779,6.69]),
 [[-3.199,3.146,3.756],[-3.428,2.792,4.125],[-3.51,2.065,4.946],[-3.591,1.824,5.75],[-3.608,1.659,6.463],[-3.572,1.663,6.881],[-3.557,1.867,7.165],[-3.543,2.213,7.298],[-3.557,2.697,7.124],[-3.567,3.428,6.784]],.079,'ac','Mazda 07-11, No. 1. Compressor outlet to condenser inlet.')
run('acLow','A/C · suction hose LO',base('txv',[-1.747,5.852,-5.19],[-1.747,5.852,-4.96]),base('acComp',[-3.474,3.066,3.132],[-3.623,3.133,3.387]),
 [[-1.761,5.865,-4.662],[-2.457,6.239,-4.263],[-3.904,6.718,-3.738],[-3.888,7.158,-2.239],[-4.424,7.541,-1.275],[-4.372,7.563,-.491],[-4.239,7.595,.652],[-4.087,7.573,1.587],[-3.994,7.364,2.712],[-3.605,6.71,3.746],[-3.442,6.502,4.091],[-3.319,5.593,4.635],[-3.28,4.931,4.694],[-3.34,4.112,4.332],[-3.558,3.561,3.849]],.11,'ac','Mazda 07-11, No. 2. Evaporator to compressor.')
part('acLow')
for(let [p,q] of [[[-4.264,7.595,.472],[-4.184,7.596,1.098]],[[-3.328,5.653,4.614],[-3.283,5.139,4.722]]]){
 rod(alu,p,q,.157,26)
 for(let t of [.15,.23,.77,.85])ferrule(V(p).lerp(V(q),t).toArray(),V(q).sub(V(p)),.162,.021,band)
}
cyl(alu,[-4.376,7.663,-.491],.092,.266);cyl(nylon,[-4.376,7.806,-.491],.117,.125,'y',10)
run('acLiquid','A/C · liquid pipe',base('condenser',[-4.488,2.538,6.525],[-4.443,2.47,6.695]),base('txv',[-1.747,5.53,-5.19],[-1.747,5.53,-4.962]),
 [[-4.442,2.453,7.024],[-4.425,2.324,7.294],[-4.398,1.851,7.297],[-4.411,1.713,6.853],[-4.414,1.701,6.373],[-4.414,1.974,5.477],[-4.356,2.093,3.737],[-4.327,2.122,2.867],[-4.298,2.644,2.345],[-4.24,3.688,1.301],[-4.211,4.21,0.779],[-4.194,4.384,0.518],[-4.154,4.654,0.057],[-4.037,4.872,-0.184],[-3.816,4.906,-0.468],[-3.56,4.912,-0.884],[-3.073,5.062,-1.874],[-2.189,5.374,-3.933]],.056,'ac','Mazda 07-11, No. 3. Condenser to expansion valve.',true)
part('acLiquid')
cyl(alu,[-4.444,2.556,6.694],.076,.244);cyl(nylon,[-4.444,2.669,6.694],.085,.099,'y',10)
// 05-15. Two controls and a clutch circuit. No automatic transmission cooler.
part('shifter');box(nylon,[0,4.534,-10.174],[.755,.171,.634],.061)
add('gearBracket','Cable bracket A26M-R','Supports both cables. Item 21 on am3zzw00013321.','gear')
box(steel,[3.464,4.956,-1.587],[1.118,.124,.27],.049)
for(let x of [3.325,3.695]){tor(alu,[x,5.145,-1.587],.106,.023,'z',20);box(steel,[x,5.032,-1.587],[.178,.041,.23],.012)}
add('reverse','Reverse light switch','Item 3 on am3zzw00005931.','gear')
cyl(steel,[4.144,5.231,.513],.139,.354,'y',6)
box(nylon,[4.144,5.482,.513],[.223,.283,.237],.032)
parts.neutral.doc=esi(section.gear)
for(const [id,title,x,z] of [['neutralPlug','Neutral switch connector',3.858,-.398],['reversePlug','Reverse lamp switch connector',4.144,.691]]){
 add(id,title,'A26M-R. Connector and retaining tab are schematic.','gear')
 box(nylon,[x,5.525,z],[.19,.132,.206],.022)
 box(steel,[x,5.601,z],[.132,.042,.118],.011)
 if(id==='reversePlug'){
  parts[id].does='0918-601 · Y from METER, W to BCM and the reverse lamps. Two separate cavities. Switch closes in R. Check orientation on the vehicle.'
  for(const u of [-.043,.043]){
   cyl(nylon,[x+u,5.521,.794],.033,.039,'z',16)
   cyl(steel,[x+u,5.521,.696],.019,.201,'z',16)
  }
 }
}
for(const s of S){
 const a=s===1,x=3.51+s*.185
 part('gearbox')
 cyl(steel,[x,5.235,-1.03],.107,.383,'y',12)
 box(alu,[x,5.221,-1.101],[.111,.086,.391],.026)
 run(a?'selectCable':'shiftCable',a?'Selector cable':'Shift cable',base('shifter',[.157*s,4.523,-9.95],[.157*s,4.492,-9.716],nylon),base('gearbox',[x,5.219,-1.209],[x,5.171,-1.395],steel),
 [[.162*s,4.318,-9.329],[.091+s*.157,3.867,-8.461],[.314+s*.155,3.619,-7.714],[1.618+s*.168,3.716,-6.099],[2.811+s*.18,4.5,-3.527],[x,4.959,-2.321],[x,5.113,-1.814]],.064,'gear','Mechanical cable A26M-R, item '+(a?3:4)+' on am3zzw00013321.')
 add(a?'gearBond1':'gearBond2','Transmission ground strap · No. '+(a?6:8),'Connection on A26M-R. Other end is illustrative in Wiring.','gear')
 const xx=a?3.9:2.469
 cyl(alu,[xx,5.305,.917],.129,.247);cyl(band,[xx,5.457,.917],.141,.055);cyl(steel,[xx,5.514,.917],.091,.069,'y',6)
}
add('clutchMaster','Clutch master cylinder','Hydraulic pedal linkage.','hydro')
cyl(nylon,[4.821,5.142,-5.651],.209,1.046,'z')
rod(steel,[4.821,5.142,-6.113],[4.854,4.85,-6.314],.054)
box(steel,[4.821,5.142,-5.491],[.777,.635,.078],.035)
add('slave','Clutch slave cylinder','A26M-R, am3zzw00013321, No. 7 and section 05-10.','hydro')
cyl(alu,[2.796,4.445,2.241],.213,1.122,'x')
box(patina,[2.896,4.432,2.055],[.857,.547,.223],.044)
rod(steel,[2.235,4.445,2.241],[1.965,4.488,2.091],.077)
run('clutchPipe','Clutch pipe',base('clutchMaster',[4.821,5.142,-5.173],[4.845,5.133,-4.951]),base('slave',[3.246,4.455,2.241],[3.527,4.433,2.245]),
 [[4.874,5.104,-3.646],[5.117,5.046,-1.036],[5.322,5.052,-.482],[5.426,5.004,.065],[5.424,4.918,.427],[5.344,5.034,.741],[5.097,5.179,1.052],[4.961,5.133,1.313],[4.787,5.162,1.487],[4.439,5.22,1.835],[4.265,5.249,2.009],[4.033,5.017,2.241],[3.906,4.871,2.242],[3.653,4.579,2.244]],.047,'hydro','Master to slave cylinder.',true)
run('clutchSupply','Master cylinder supply',base('bmc',[3.085,7.226,-2.961],[3.395,7.084,-3.035]),base('clutchMaster',[4.824,5.261,-5.432],[4.824,5.475,-5.432]),
 [[3.671,6.951,-3.151],[4.328,6.571,-3.661],[4.75,6.111,-4.844],[4.818,5.718,-5.376]],.063,'hydro','Shared brake and clutch reservoir to master cylinder.')
