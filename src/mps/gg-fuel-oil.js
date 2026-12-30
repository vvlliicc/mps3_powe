// GG · Mazdaspeed6, US 2006 L3 with TC. Coordinates are estimated in 100 mm
// units. Callouts and terminal colours are separate from routing guesses.
import {T,V,S,pi,tau,cos,sin,grid,box,cyl,tor,rod,line,mat,ivory,alloy,chrome,steel,plastic,black,seal} from '../bl/kit.js'
const copper=mat(0xb56d43,.71,.32),cast=mat(0x72716b,.55,.48),nylon=mat(0xdad0b7,.09,.5),zinc=mat(0xa1a398,.67,.37)
const rubber=mat(0x252427,.06,.69),loom=mat(0x373737,.05,.49),sleeve=mat(0xb8a886,.42,.47)

// A continuous tube is the common wall under each ferrule. Put both cuffs on
// the actual spline, including on short curves and on reversed connections.
function pipe(piece,key,name,section,pair,points,r,material,description,system='fuel'){
 piece(key,name,system,section,description,{ends:[points[0],points.at(-1)],connects:pair})
 const c=new T.CatmullRomCurve3(points.map(V),false,'catmullrom',.43)
 const len=c.getLength()
 line(material,points,r,Math.max(Math.ceil(len*9),points.length*8),false,14)
 for(const end of [0,1]){
  const pos=d=>c.getPointAt(end+(end?-d:d)/len).toArray(),h=Math.min(.19,r*2.6,len*.22)
  rod(material===loom?black:steel,pos(.008),pos(h),r*1.16,14)
  rod(material===loom?seal:zinc,pos(h*.62),pos(h*.88),r*1.31,16)
 }
}
function turbo({piece}){
 // E6U113ZW601 and E6U113ZW602. Opposed lateral water connections leave
 // the top for the feed and the lower two-bolt flange for the return.
 const x=-.363,z=-1.623
 piece('snail')
 for(const s of S){
  cyl(cast,[x+s*.132,5.052,z],.392,.088,'x',32)
  tor(steel,[x+s*.144,5.052,z],.387,.024,'x')
  cyl(zinc,[x,5.027,z+s*.368],.097,.079,'z',6)
 }
 cyl(cast,[x,5.392,z],.113,.14)
 box(cast,[x,4.706,z],[.238,.121,.475],.041)
 piece('turboFeed','Turbo oil feed and sealing rings','engine','turboOil',
  '334962471 and 334966325. Upper oil pipe with a locating tab and paired sealing rings. Engine-side port is provisional.',
  {connects:['block','snail'],ends:[[-1.293,4.879,-.281],[x,5.45,z]]})
 const feed=[[-1.293,4.879,-.281],[-1.293,4.879,-.416],[-1.234,4.945,-.485],[-.703,4.989,-.502],[-.501,5.033,-.66],[-.483,5.084,-.947],[-.331,5.322,-1.142],[-.315,5.492,-1.281],[x,5.537,-1.413],[x,5.542,z]]
 // Short rubber section between the two metallic ends. Both clamps
 // follow the same centreline and are retained by the shoulder.
 line(zinc,feed.slice(0,3),.034,24,false,14)
 line(zinc,feed.slice(3),.034,66,false,14)
 const at=t=>V(feed[2]).lerp(V(feed[3]),t).toArray()
 rod(rubber,at(-.044),at(1.042),.057,18)
 for(const t of [.068,.847]){
  rod(zinc,at(t),at(t+.093),.063,18)
  const p=at(t+.04)
  cyl(steel,[p[0],p[1]+.058,p[2]],.024,.067,'z',6)
 }
 rod(steel,at(.976),at(1.037),.067,16)
 box(steel,[-.75,4.978,-.414],[.134,.057,.236],.02)
 cyl(chrome,[-.75,5.019,-.357],.041,.081,'y',6)
 cyl(steel,feed[1],.085,.134,'z')
 cyl(chrome,[-1.293,4.879,-.339],.053,.13,'z')
 cyl(chrome,[-1.293,4.879,-.49],.073,.062,'z',6)
 cyl(zinc,[x,5.539,z],.102,.126)
 for(const y of [5.467,5.612])cyl(copper,[x,y,z],.102,.022)
 cyl(steel,[x,5.536,z],.061,.246)
 cyl(chrome,[x,5.643,z],.085,.056,'y',6)
 box(steel,[x-.098,5.503,z],[.028,.149,.07],.012)
 piece('turboReturn','Turbo oil return and bellows','engine','turboOil',
  '334949831 and 334966325. Lower flange, two fasteners and a flexible section. Crankcase port and heat shielding are estimates.',
  {connects:['snail','block'],ends:[[x,4.657,z],[-.413,4.149,-.284]]})
 box(zinc,[x,4.631,z],[.224,.069,.442],.033)
 for(const s of S)cyl(steel,[x,4.585,z+s*.157],.043,.079,'y',6)
 line(zinc,[[x,4.657,z],[x,4.36,z],[x,4.27,-1.54],[-.372,4.207,-1.169],[-.399,4.158,-.606],[-.413,4.149,-.284]],.081,56,false,20)
 for(let i=0;i<6;i++)tor(steel,[x,4.362+i*.034,z],.083,.014,'y',24)
 cyl(cast,[-.413,4.149,-.311],.123,.096,'z',6)
}
// The two circular openings in 450904059 have different equipment. The
// transfer pickup belongs inside the saddle. Do not bridge it underneath
// the propeller shaft or model a second electric fuel pump.
const left=3.3595,right=-3.989,z0=-20.091
function moduleParts({piece}){
 const x=left,z=z0
 piece('pumpCap','Pump cap, packing and retainer','fuel','fuelModule','449703313 · cap 4, packing 6 and retainer 7. Tab indexing is estimated.',{drawingRows:[4,6,7]})
 tor(seal,[x,3.846,z],.555,.045,'y',56)
 tor(steel,[x,3.86,z],.62,.05,'y',56)
 tor(plastic,[x,3.951,z],.579,.066,'y',56)
 for(let j=0;j<24;j++){
  const a=j*tau/24
  box(plastic,[x+.606*cos(a),3.936,z+.606*sin(a)],[.111,.149,.089],.015,[0,-a,0])
 }
 piece('pumpModule','In-tank pump module and strainer','fuel','fuelModule','449703313 · fuel pump unit 5. Service cover and retaining stack are separate.',{drawingRows:[5]})
 cyl(nylon,[x,3.916,z],.553,.09,'y',52)
 tor(ivory,[x,3.963,z],.418,.022,'y')
 cyl(nylon,[x,2.616,z],.459,.144,'y',40)
 for(const s of S){
  cyl(zinc,[x+s*.339,3.265,z],.031,1.271)
  tor(steel,[x+s*.339,3.108,z],.041,.014,'y')
  line(chrome,Array.from({length:177},(_,i)=>[x+s*.339+.054*cos(i*tau/16),3.109+.775*i/176,z+.054*sin(i*tau/16)]),.011,220,false,8)
 }
 grid(nylon,43,5,(u,v)=>{
  const a=(.163+.69*u)*tau
  return [x+.438*cos(a),2.611+.697*v,z+.438*sin(a)]
 })
 box(nylon,[x+.168,3.244,z+.171],[.253,1.302,.103],.047)
 box(seal,[x-.122,4.018,z+.11],[.261,.136,.205],.021)
 box(ivory,[x-.122,4.108,z+.11],[.21,.111,.161],.019)
 cyl(nylon,[x+.12,4.054,z+.295],.088,.227)
 cyl(ivory,[x+.12,4.14,z+.428],.063,.302,'z')
 piece('pumpMotor','Electric fuel pump and inlet filter','fuel','pumpParts','449760052 · pump 5 and filter 7 within the unit.',{drawingRows:[5,7]})
 cyl(steel,[x-.084,3.103,z+.051],.168,.812)
 cyl(alloy,[x-.084,3.076,z+.051],.181,.594)
 cyl(nylon,[x-.084,3.612,z+.051],.085,.289)
 box(sleeve,[x-.079,2.703,z+.085],[.471,.083,.31],.034)
 for(let j=0;j<6;j++)box(ivory,[x-.247+j*.064,2.736,z+.085],[.019,.033,.272],.006)
 line(nylon,[[x-.084,3.711,z+.051],[x-.086,3.793,z+.131],[x+.12,3.819,z+.292],[x+.12,3.898,z+.295]],.044,32)
 piece('pumpRegulator','Filter body and pressure regulator','fuel','pumpParts','449760052 · filter body 2 and regulator 4. Internal passages omitted.',{drawingRows:[2,4]})
 cyl(ivory,[x+.212,3.399,z-.075],.117,.973)
 cyl(zinc,[x+.229,3.081,z-.081],.131,.237)
 tor(chrome,[x+.229,3.145,z-.081],.128,.018,'y')
 piece('subSender','Sub sender · 0114-204','fuel','senderCircuit','Second sender of 0114-2. The arm sweep and port orientation are illustrative.')
 cyl(plastic,[right,3.876,z],.603,.147,'y',46)
 tor(steel,[right,3.874,z],.622,.051,'y')
 box(nylon,[right,3.988,z],[.245,.126,.205],.025)
 box(nylon,[right,3.505,z],[.241,.741,.249],.041)
 box(nylon,[right-.1,3.29,z+.133],[.123,.207,.159],.029)
 for(const [u,s] of [[right,-1],[x,1]]){
  if(s>0)piece('mainSender','Main level sender · 0114-203','fuel','senderCircuit','The main level resistor shares the pump connector in 0114-2.')
  box(black,[u+.173*s,3.297,z+.245],[.131,.333,.206],.035)
  cyl(steel,[u+.231*s,3.303,z+.245],.061,.098,'x')
  line(zinc,[[u+.25*s,3.303,z+.245],[u+.396*s,3.301,z+.265],[u+.953*s,3.013,z+.291],[u+.951*s,3.012,z+.561]],.019,26)
  cyl(black,[u+.953*s,3.016,z+.573],.121,.319,'z')
 }
 pipe(piece,'saddlePickup','Transfer pickup over the saddle','pumpParts',['subSender','pumpModule'],
  [[right,3.332,z-.118],[-3.34,3.536,-20.382],[-3.027,3.71,-20.382],[-2.992,3.932,-20.382],[-2.73,3.969,-20.382],[-1.84,3.966,-20.382],[1.442,3.966,-20.382],[1.851,3.961,-20.382],[2.013,3.918,-20.382],[2.039,3.621,-20.382],[2.554,3.492,-20.608],[3.14,3.186,-20.758],[x,3.069,-20.64],[x,3.038,z-.416]],.048,nylon,'Transfer element 6. Internal passage is schematic and the remote pickup location is provisional.')
 piece('serviceCover','Pump access cover under rear cushion','fuel','fuelModule','449703313 · service hole cover 1. The floor aperture is not measured.',{drawingRows:[1]})
 box(steel,[x,4.468,z-.498],[1.333,.077,.552],.036)
 box(steel,[x,4.468,z+.485],[1.333,.077,.578],.036)
 for(const s of S)box(steel,[x+s*.438,4.468,z-.013],[.468,.077,.42],.033)
 tor(seal,[x,4.48,z],.219,.057,'y')
 tor(zinc,[x,4.507,z],.622,.024,'y')
 for(const s of S)for(const t of S)cyl(alloy,[x+.583*s,4.514,z+.64*t],.049,.044,'y',6)
}
function filler({piece,side}){
 // 450904059. The left-hand filler runs inboard of the rear tyre, out to
 // the pocket behind the arch. Keep the evaporative hose and filter distinct.
 const cap=side(1,-28.18,7.65,-.281)
 const neck=[6.175,4.301,-23.873]
 piece('fillPipe','Fuel filler pipe and brackets','fuel','tank','450904059 · item 4. Left side per owner book 5-39. Bends and fixing points are estimated.',{drawingRows:[4]})
 const p=[neck,[6.165,5.56,-23.976],[6.354,6.467,-24.337],[6.872,7.147,-25.544],[7.232,7.316,-26.893],[7.652,7.333,-27.884],[8.038,7.65,-28.18],cap]
 line(steel,p,.195,106,false,20)
 for(const u of [.08,.245])cyl(zinc,[cap[0]-u,...cap.slice(1)],.258,.059,'x',26)
 for(const k of [2,4]){
  const [x,y,z]=p[k]
  box(zinc,[x-.142,y,z],[.514,.073,.224],.028)
  cyl(alloy,[x-.304,y+.043,z],.062,.065,'y',6)
 }
 piece('fuelCap','Fuel filler cap','fuel','evapCircuit','445283204 · item 1. External service side and cap.',{drawingRows:[1]})
 cyl(black,cap,.283,.14,'x',36)
 box(plastic,[cap[0]+.096,...cap.slice(1)],[.092,.096,.423],.033)
 pipe(piece,'fillJoint','Filler joint hose','tank',['tank','fillPipe'],[[4.829,3.434,-23.143],[5.039,3.561,-23.51],[5.471,3.707,-24.118],[5.724,3.733,-24.24],[6.116,4.058,-23.967],[6.166,4.309,-23.871]],.196,rubber,
  '450904059 · item 1. Flexible joint with a clamp at each end. Clamp orientation is not measured.')
 pipe(piece,'evapVent','Filler vent hose','tank',['tank','fillPipe'],[[4.381,3.49,-23.114],[4.514,3.764,-23.884],[5.181,3.945,-24.446],[5.914,4.11,-24.481],[6.22,4.562,-24.248],[6.19,5.734,-24.527],[6.223,6.632,-24.817],[6.57,7.152,-25.566],[6.773,7.481,-26.887],[7.449,7.562,-27.962],[7.821,7.624,-28.173]],.057,rubber,
  '450904059 · item 3. The filler vent runs alongside the larger pipe. The original clips are unresolved.')
 piece('evapFilter','EVAP fresh-air filter','fuel','tank','450904059 · item 5 beside the filler neck.',{drawingRows:[5]})
 cyl(plastic,[7.968,7.459,-28.927],.241,.769)
 for(const d of [-.357,0,.357])tor(black,[7.968,7.459+d,-28.927],.243,.023,'y')
 line(black,[[7.968,7.778,-28.927],[7.967,8.087,-28.926],[7.804,8.172,-28.985],[7.746,7.992,-29.013]],.074,30)
 box(steel,[7.968,7.524,-28.551],[.178,.146,.687],.048)
}
function vapour({piece}){
 piece('canister','Charcoal canister and retaining bands','fuel','evapService','445122588 · item 4. Tank-side package, protective panels omitted.',{drawingRows:[4]})
 box(plastic,[3.663,2.929,-24.478],[1.775,.972,1.25],.179)
 for(const s of S){
  box(steel,[3.663+.478*s,2.454,-24.478],[.114,.065,1.41],.028)
  for(const k of S)box(steel,[3.663+.478*s,2.695,-24.478+.649*k],[.114,.541,.071],.024)
 }
 piece('evapPump','EVAP leak detection pump','fuel','evapService','445122588 · item 5. Atmospheric branch of the charcoal canister.',{drawingRows:[5]})
 cyl(black,[2.572,2.919,-24.561],.321,.511,'x')
 cyl(steel,[2.559,2.969,-24.963],.176,.312)
 box(black,[2.566,3.161,-24.529],[.485,.235,.579],.059)
 pipe(piece,'filterPipe','EVAP filter line','evapCircuit',['evapPump','evapFilter'],
  [[2.556,2.987,-25.065],[2.689,3.173,-25.199],[4.112,3.424,-25.365],[5.596,4.388,-25.239],[6.183,4.981,-25.261],[6.243,5.673,-25.483],[6.286,6.765,-25.736],[6.608,7.317,-26.676],[7.074,7.345,-27.851],[7.461,7.141,-28.733],[7.801,7.104,-28.961]],.054,seal,'445295651 · filtered air to the leak detection pump. Path through the wheel housing is estimated.')
 piece('vapourValve','Tank vapour outlet and shut-off valve','fuel','evapCircuit','445295651 · schematic outlet. Valve and rollover positions are approximate.')
 cyl(black,[2.237,4.177,-22.649],.241,.201)
 tor(steel,[2.237,4.197,-22.649],.223,.026,'y')
 pipe(piece,'vapourPipe','Tank vapour line','evapCircuit',['vapourValve','canister'],
  [[2.347,4.252,-22.772],[2.46,4.251,-23.167],[2.699,4.131,-23.392],[2.788,3.844,-23.552],[3.035,3.177,-23.892]],.039,seal,'445295651 · vapour path from the tank outlet to the charcoal canister.')
 piece('purgeValve','Purge solenoid valve','fuel','evapService','445110975 · purge valve, engine side. Bracket and connector axis are estimates.')
 cyl(black,[2.667,6.234,.174],.134,.423,'z')
 tor(steel,[2.667,6.234,.206],.142,.021)
 box(plastic,[2.813,6.245,.161],[.18,.212,.173],.032)
 cyl(ivory,[2.667,6.234,.43],.067,.129,'z')
 pipe(piece,'purgeHose','Purge hose with check valve','evapCircuit',['purgeValve','manifold'],
  [[2.667,6.234,.48],[2.659,6.226,.649],[2.344,6.281,1.451],[1.921,6.003,2.162],[1.777,5.467,2.732],[1.708,5.142,3.014],[1.315,4.891,3.296]],.039,seal,
  '445295651 · a check valve sits between the purge solenoid and the intake manifold. Port orientation is illustrative.')
 cyl(nylon,[2.344,6.281,1.451],.091,.109,'z')
 tor(black,[2.344,6.281,1.467],.091,.011)
 // Keep the longitudinal pipes in separate lanes under the floor.
 pipe(piece,'purgePipe','Underbody vapour pipe','evapCircuit',['canister','purgeValve'],
  [[3.95,3.391,-24.285],[3.95,3.639,-24.302],[3.961,4.103,-24.181],[4.151,4.247,-23.678],[4.712,4.111,-22.78],[4.819,4.092,-20.36],[4.712,4.027,-18.512],[4.449,3.716,-17.843],[4.358,2.533,-17.472],[3.542,2.353,-16.472],[3.498,2.379,-14.471],[3.498,2.379,-8.662],[3.485,2.405,-6.035],[3.539,2.68,-4.377],[3.58,3.705,-3.291],[3.581,5.252,-2.656],[3.188,5.553,-1.527],[3.109,5.612,-1.027],[2.649,5.881,-.792],[2.667,6.234,-.019]],.043,zinc,
  '445295651 · canister to purge valve. Steel and rubber transitions, clips and body penetrations are provisional.')
 pipe(piece,'fuelSupply','Fuel supply to the high-pressure pump','fuelModule',['pumpModule','pumpHP'],
  [[left+.12,4.14,z0+.553],[left+.12,4.14,z0+.785],[3.429,4.097,-18.685],[3.303,3.759,-17.941],[3.289,3.311,-17.659],[3.247,2.458,-17.421],[3.246,2.338,-16.579],[3.248,2.347,-14.387],[3.248,2.347,-8.64],[3.241,2.357,-6.03],[3.251,2.527,-4.54],[3.193,3.593,-3.236],[3.108,5.339,-2.727],[2.689,5.49,-1.804],[2.49,5.952,-.796],[2.475,6.631,-.367],[2.685,6.737,.171],[2.735,6.794,.811],[2.441,6.803,.854]],.051,steel,
  '449703313 and 449688324 · tank pump to the HP pump quick release. Illustrative low-pressure routing.')
}
function senderHarness({piece}){
 // 0114-2 terminal-side views 0114-203 and 0114-204. Actual terminal
 // orientation is unknown. Separate leads identify circuit destinations.
 const a=[left-.122,4.154,z0+.11],b=[right,4.048,z0]
 piece('bcm','BCM · fuel gauge connections','fuel','bcmLoc','667106024 · lower left kick panel. Only the sender side of the circuit is shown.')
 box(plastic,[7.028,5.593,-6.613],[.491,1.283,1.192],.092)
 for(const y of [5.248,5.645,6.023])box(ivory,[6.769,y,-6.613],[.144,.275,.891],.041)
 for(let i=0;i<6;i++)box(steel,[7.268,5.264+i*.135,-6.613],[.041,.059,.882],.014)
 const main=(dx,dz)=>[a[0]+dx,a[1],a[2]+dz]
 const aux=dx=>[b[0]+dx,b[1],b[2]-.039]
 for(const [k,pt] of [['pumpModule',a],['subSender',b]]){
  piece(k)
  for(const x of S)for(const z of S){
   const p=[pt[0]+x*.052,pt[1]-.009,pt[2]+z*.039]
   if(k==='subSender'&&z>0)box(black,[p[0],p[1]+.012,p[2]],[.064,.016,.053],.006)
   else cyl(copper,p,.023,.055,'y',8)
  }
 }
 const cord=(key,name,pair,path,note)=>pipe(piece,key,name,'senderCircuit',pair,path,.019,loom,note)
 cord('levelLink','Level senders · 0114-203 to 204',['pumpModule','subSender'],
  [main(.052,-.039),[3.261,4.223,-20.156],[2.17,4.25,-20.279],[-2.973,4.248,-20.263],[-3.992,4.156,-20.269],aux(-.052)],
  '0114-203 to 0114-204 · series connection of the two fuel level senders.')
 // The shared body run is separated into parallel sheaths for inspection.
 const body=d=>[[3.35+d,4.358,z0],[3.35+d,4.628,z0],[3.661,4.726,-19.883-d],[4.307,4.681,-19.511-d],[5.635,4.673,-19.183-d],[6.497+d,4.625,-18.074],[6.435+d,3.768,-16.68],[6.472+d,3.564,-12.321],[6.443+d,3.948,-8.235]]
 cord('mainLevel','Pump sender to BCM · Y/G',['pumpModule','bcm'],
  [main(-.052,-.039),[3.204,4.237,-20.003],...body(-.068),[6.194,4.557,-7.453],[6.209,4.921,-6.934],[6.734,5.18,-6.649]],
  '0114-2 · 0114-203 to the BCM connector region. The cluster circuit beyond the BCM is omitted.')
 cord('subLevel','Auxiliary sender to BCM · R/Y',['subSender','bcm'],
  [aux(.052),[-3.808,4.179,-19.792],[-3.721,4.261,-19.287],[-2.102,4.267,-19.177],[2.388,4.267,-19.172],[3.083,4.245,-19.471],[3.391,4.241,-19.862],...body(.068),[6.593,4.721,-7.195],[6.604,5.261,-6.722],[6.735,5.319,-6.649]],
  '0114-2 · 0114-204 to the BCM connector region. Return and harness clip locations are illustrative.')
 cord('pumpFeed','Pump relay output · G/R',['pumpModule','relay'],
  [main(.052,.039),...body(0),[6.542,4.028,-7.112],[6.548,4.476,-6.175],[6.323,5.224,-4.291],[5.869,4.956,-3.254],[5.079,5.616,-2.788],[4.891,6.15,-1.716],[4.963,6.484,.68],[5.15,6.859,1.493]],
  '0114-2 · pump supply to the F-01 enclosure at the relay end. C-06, individual relay contacts and fuse continuity are unverified.')
 piece('pumpEarth','Fuel pump ground region','fuel','fuelCircuit','0114-2 indicates ground references 12 and 13. Floor stud is provisional.')
 cyl(steel,[2.546,4.387,-19.714],.082,.08,'y',6)
 tor(copper,[2.546,4.344,-19.714],.087,.024,'y')
 cord('pumpGround','Fuel pump ground lead · B',['pumpModule','pumpEarth'],
  [main(-.052,.039),[3.005,4.213,-19.771],[2.762,4.297,-19.714],[2.633,4.351,-19.714]],
  '0114-2 · black conductor to the ground region. Ground split, terminal crimp and resistance are untested.')
}
export function ggFuelOil(g){
 turbo(g)
 moduleParts(g)
 filler(g)
 vapour(g)
 senderHarness(g)
}
