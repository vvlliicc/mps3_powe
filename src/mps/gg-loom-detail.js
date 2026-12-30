// 2006 US Mazdaspeed6 L3 with TC. Branches follow installation regions,
// not a surveyed harness. A joint with another loom means shared wrapping,
// never an electrical splice. See the associated Mazda circuit for pin data.
import {T,V,S,box,cyl,rod,tor,line,plastic,black,mat} from '../bl/kit.js'
const jacket=mat(0x24252a,.03,.72), tape=mat(0x141519,.04,.42), lock=mat(0x60636a,.13,.49)
const terminal=mat(0xae8b59,.61,.33), tin=mat(0xb7b6ad,.68,.32), seal=mat(0x4c504d,.02,.72)
const colours={W:0xe0ded7,R:0xb32b31,B:0x18191c,Y:0xe4b428,L:0x255bbb,G:0x348859,BR:0x77543b}
const pvc=Object.fromEntries(Object.entries(colours).map(([key,c])=>[key,mat(c,.02,.46)]))

// Local frame +z runs towards the socket. Make the shroud hollow, add
// insulating partitions, female terminals, seals and the actual occupied
// conductor positions. Null means a vacant cavity in the connector view.
function socket(origin,axis,rows){
 const forward=V(axis).normalize()
 const side=new T.Vector3(0,1,0).cross(forward).normalize()
 const up=forward.clone().cross(side)
 const rot=new T.Euler().setFromRotationMatrix(new T.Matrix4().makeBasis(side,up,forward)).toArray().slice(0,3)
 const at=(x,y,z)=>V(origin).addScaledVector(side,x).addScaledVector(up,y).addScaledVector(forward,z).toArray()
 const brick=(m,x,y,z,w,h,d,r=.003)=>box(m,at(x,y,z),[w,h,d],r,rot)
 rod(tape,at(0,0,-.344),at(0,0,-.308),.035,14)
 const nx=rows[0].length,ny=rows.length,w=nx*.053,h=ny*.052
 for(const s of S){
  brick(plastic,0,s*(h/2+.009),-.088,w+.032,.018,.179,.005)
  brick(plastic,s*(w/2+.008),0,-.088,.016,h,.179)
 }
 for(let i=1;i<nx;i++)brick(tape,i*.053-w/2,0,-.089,.009,h,.173)
 for(let i=1;i<ny;i++)brick(tape,0,i*.052-h/2,-.089,w,.008,.173)
 brick(lock,0,h/2+.024,-.094,.065,.018,.104,.005)
 brick(black,0,h/2+.038,-.061,.077,.012,.026)
 rows.forEach((row,j)=>row.forEach((code,i)=>{
  if(!code)return
  const [base,stripe]=code.split('/'),x=(i-(nx-1)/2)*.053,y=((ny-1)/2-j)*.052
  const tail=[[x*.36,y*.43,-.328],[x*.47,y*.55,-.285],[x,y,-.223],[x,y,-.15]]
  line(pvc[base],tail.map(p=>at(...p)),.0088,12,false,10)
  if(stripe)line(pvc[stripe],tail.map(([a,b,c])=>at(a,b+.007,c)),.003,12)
  rod(seal,at(x,y,-.192),at(x,y,-.15),nx===1?.028:.024,12)
  rod(terminal,at(x,y,-.156),at(x,y,-.092),.012,12)
  for(const s of S)brick(terminal,x+s*.01,y,-.051,.006,.02,.102,.001)
  brick(terminal,x,y-.009,-.051,.022,.006,.102,.001)
 }))
}
function loom(g,key,label,section,detail,connects,path,radius,meta={}){
 const ends=[path[0],meta.plugSeat||path.at(-1)]
 g.piece(key,label,'electrics',section,detail+' Outer route estimated. A shared sheath does not establish circuit continuity.',
  {loomDetail:true,bayBranch:true,connects,ends,...meta})
 // Each continuous cable reaches both seats. Ribbing and end tape are
 // part of the same selectable item, never substitutes for the cable.
 line(jacket,path,radius,path.length*9,false,12)
 const c=new T.CatmullRomCurve3(path.map(V),false,'catmullrom',.43)
 const len=c.getLength()
 for(const t of [.12,.83]){
  const dt=Math.min(.033,.038/len)
  rod(tape,c.getPointAt(t-dt).toArray(),c.getPointAt(t+dt).toArray(),radius*1.15,16)
 }
 const count=Math.min(55,Math.floor(len/.06))
 for(let i=1;i<count;i++){
  const t=i/count
  if(t<.17||t>.77)continue
  rod(black,c.getPointAt(t).toArray(),c.getPointAt(t+.48/count).toArray(),radius*1.09,10)
 }
}
function branch(g,key,label,section,detail,connects,path,connector,rows,axis){
 const origin=path.at(-1)
 const start=V(origin).addScaledVector(V(axis).normalize(),-.324).toArray()
 const points=[...path.slice(0,-1),start]
 loom(g,key,label,section,detail,connects,points,.031,{connector,cavityRows:rows,plugSeat:origin})
 socket(origin,axis,rows)
}
function relay(g,key,label,section,connector,x,z,detail){
 g.piece(key,label,'electrics',section,detail,{connector,loomDetail:true,bayBranch:true})
 const w=.141,d=.145
 box(black,[x,6.963,z],[w+.008,.036,d+.008],.006)
 box(plastic,[x,7.087,z],[w,.225,d],.014)
 box(lock,[x,7.202,z],[w-.03,.009,d-.033],.004)
 for(const s of S){
  box(black,[x+s*.064,7.059,z],[.019,.111,d+.002],.005)
  box(tin,[x+s*.036,6.951,z],[.029,.072,.009],.001)
  box(tin,[x,6.951,z+s*.042],[.009,.072,.027],.001)
 }
}
// F-01, 00F-1, front arrow down (+z). Items 5/6 on D6U114ZWC001
// distinguish the two relays with confusing cover legends.
function distribution(g){
 relay(g,'pumpSpeedRelay','Fuel pump speed control relay','fuelCircuit','0114-202',5.087,1.666,
  '0114-2. Fuel pump speed control, marked FUEL PUMP RELAY on the cover. Works with the pump resistor.')
 relay(g,'pumpRelay','Fuel pump circuit relay','fuelCircuit','0114-201',5.087,2.045,
  '0114-2. Fuel pump relay, marked CIRCUIT RELAY on the cover. Separate from the speed control relay.')
 relay(g,'starterRelay','Starter relay','startCircuit','0119-102',5.087,2.235,
  '0119-1. ST RELAY on cover. The manual gearbox uses the clutch interlock switch on the relay control side.')
 relay(g,'mainRelay','Engine main relay','fuseMap','0140-335',5.488,1.666,
  '00F-1 and 0140-3a. Main relay in the engine compartment fuse block.')
 relay(g,'screenRelay','Rear defroster relay','rearScreen','0912-101',5.25,1.856,
  '0912-1 and 00F-1. DEFOG RELAY in F-01 beside the horn relay position. Only the B/Y load branch is traced.')
 // Two load contacts extend through separate holes in the F-01 tray.
 for(const [id,x,z] of [['pumpRelay',5.123,2.045],['screenRelay',5.214,1.856]]){
  g.piece(id)
  cyl(terminal,[x,6.877,z],.024,.123,'y',12)
 }
 const banks=[
  [5.978,[12,11,10,9]],[6.068,[8,7,6,5]],[6.158,[4,3,2,1]],
  [5.882,[26,25,24,23,22,21]],[5.769,[30,29,28,27]],
  [5.664,[35,34]],[5.565,[33,32,31]],[5.381,[38,37,36,40,39]],
  [6.249,[20,19,18,17,16,15,14]]
 ]
 const cavities=[13,...banks.flatMap(([,numbers])=>numbers)].sort((a,b)=>a-b)
 g.piece('fuseArray','Main block fuse positions','electrics','fuseMap',
  '00F-1. Numbered socket groups, including main link 13 and fuel pump position 10. Empty recesses indicate positions only. Equipment and actual installed fuses require confirmation.',
  {loomDetail:true,bayBranch:true,cavities,mainLink:13,pumpFuse:10})
 for(const [x,bank] of banks)bank.forEach((num,i)=>{
  const z=2.296-(bank.length-i-1)*.101
  box(lock,[x,6.981,z],[.078,.06,.077],.006)
  box(black,[x,7.014,z],[.061,.012,.059],.003)
  for(const s of S)box(terminal,[x+s*.022,7.017,z],[.009,.015,.022])
  if(num===10){
   box(seal,[x,7.065,z],[.065,.106,.07],.007)
   for(const s of S)box(tin,[x+s*.018,7.116,z],[.009,.008,.039])
  }
 })
 box(black,[6.041,7.017,2.475],[.274,.143,.124],.011)
 box(terminal,[6.041,7.089,2.475],[.239,.01,.067],.004)
 for(const s of S)cyl(tin,[6.041+s*.091,7.104,2.475],.039,.035,'y',6)
 box(lock,[6.041,7.106,2.475],[.093,.047,.092],.005)
}
export function ggLoomDetail(g){
 if(g.bk)return
 distribution(g)
 g.piece('pumpResistor','Fuel pump resistor','electrics','fuel',
  'Fuel system location plate, engine room item 7. Resistance element and mounting envelope are illustrative.',{loomDetail:true,bayBranch:true,drawingRows:[7]})
 // The resistor bolts to the apron beside the air cleaner, outside F-01.
 box(tin,[6.439,5.937,4.841],[.049,.392,.306],.013)
 box(lock,[6.371,5.934,4.837],[.102,.247,.304],.014)
 for(let n=0;n<6;n++)box(tin,[6.307,5.94,4.725+n*.044],[.051,.202,.023],.007)
 for(const s of S)cyl(tin,[6.394,5.94+s*.155,4.839],.034,.084,'x',6)
 box(plastic,[6.352,5.941,4.639],[.146,.112,.118],.014)
 branch(g,'resistorLead','Fuel pump resistor lead','fuelCircuit',
  '0114-2. The W/R and W/G conductors connect the resistor to the pump speed control circuit at F-01.',
  ['relay','pumpResistor'],[[6.251,6.875,2.566],[6.292,6.68,2.706],[6.349,6.345,3.11],[6.352,6.178,3.899],[6.352,5.985,4.136],[6.352,5.941,4.597]],
  '0114-205',[['W/R','W/G']],[0,0,1])
 branch(g,'neutralLead','Neutral switch plug and gearbox loom','neutralCircuit',
  '0140-3j. Two populated cavities. L/R to PCM 1W and B/W to the ground branch. Separate from the starter interlock.',
  ['engineFeed','neutral'],[[1.56,7.307,-1.965],[2.35,7.119,-1.733],[2.74,6.16,-1.615],[3.007,5.478,-1.526],[3.737,4.971,-1.518],[3.848,4.737,-.983]],
  '0140-328',[['B/W','L/R']],[0,0,1])
 branch(g,'wgLead','Wastegate solenoid plug and branch','wgCircuit',
  '0140-3k. L/Y to PCM 4H and G/B to the main relay circuit.',
  ['engineFeed','wgSolenoid'],[[1.365,7.131,-2.782],[.891,6.978,-2.59],[.89,6.497,-2.493],[1.081,6.15,-2.171]],
  '0140-334',[['L/Y','G/B']],[0,0,1])
 // 0140-308 has two housings. Leave cavity 1D empty.
 const front=[[['R','B'],[null,'W']],[['G','BR'],['W/B','W']]]
 loom(g,'preSensorLead','Front HO2S loom and paired connectors','oxygenCircuit',
  '0140-3c. Front heated oxygen sensor. Connector 0140-308 has two four-way housings with seven contacts. Cavity 1D is vacant.',
  ['engineFeed','preSensor'],[[1.114,7.187,-3.035],[.61,7.049,-2.913],[-.868,7.041,-2.866],[-2.752,6.903,-2.936],[-3.088,6.356,-2.798],[-3.087,5.944,-2.69],[-3.092,5.527,-2.565],[-2.995,5.393,-2.462],[-2.995,5.377,-2.055],[-2.851,5.31,-1.978],[-2.485,5.225,-1.978]],.041,
  {connector:'0140-308',housings:front})
 for(const [i,rows] of front.entries()){
  const x=-3.08+i*.17
  socket([x,5.393,-2.165],[0,0,1],rows)
  line(jacket,[[-3.061,5.499,-2.552],[x,5.421,-2.536],[x,5.393,-2.483]],.028,10,false,10)
 }
 box(plastic,[-2.995,5.391,-2.106],[.333,.191,.128],.019)
 loom(g,'postSensorLead','Rear HO2S loom and connector','oxygenCircuit',
  '0140-3c. Separate four-way connector on the downstream heated oxygen sensor, with a heater pair and a signal pair.',
  ['preSensorLead','postSensor'],[[-3.087,5.944,-2.69],[-3.076,5.76,-2.869],[-3.064,5.066,-3.002],[-2.965,4.731,-3.275],[-2.754,3.472,-3.715],[-2.639,2.822,-3.725],[-2.639,2.756,-3.854],[-2.639,2.756,-4.107],[-2.58,2.371,-4.922],[-2.155,2.247,-4.922]],.032,
  {connector:'0140-309',cavityRows:[['G/B','W'],['W/G','BR']]})
 socket([-2.639,2.756,-4.07],[0,0,-1],[['G/B','W'],['W/G','BR']])
 box(plastic,[-2.639,2.756,-4.107],[.139,.151,.116],.019)
 branch(g,'alternatorControl','Generator control connector and loom','chargeCircuit',
  '0117, except AJ. The three-way connector has one vacant cavity. G and Y/R continue through C-08 to the PCM.',
  ['preSensorLead','alternator'],[[-3.092,5.527,-2.565],[-3.395,5.309,-1.876],[-3.571,5.165,-1.163],[-3.595,5.027,-.545]],
  '0117-01',[[null,'G','Y/R']],[0,0,1])
 loom(g,'alternatorOutput','Generator output cable and terminal boot','chargeCircuit',
  '0117, except AJ. Protected B/W pair from the generator stud to the MAIN link in F-01.',
  ['alternator','relay'],[[-3.663,4.602,-.543],[-3.725,4.425,-.933],[-3.725,4.107,-1.133],[-3.809,3.902,-.772],[-3.809,3.867,.016],[-3.837,3.649,.84],[-3.651,3.64,2.816],[-3.425,3.733,4.465],[-2.545,3.605,4.728],[.81,3.63,4.772],[3.387,3.734,4.529],[3.512,4.64,2.956],[3.77,5.705,2.527],[4.997,6.103,2.349],[6.049,6.572,2.515],[6.047,6.871,2.619]],.051,
  {connector:'0117-01',conductors:['B/W','B/W']})
 cyl(terminal,[-3.663,4.602,-.622],.054,.179,'z',12)
 cyl(tin,[-3.663,4.602,-.683],.081,.048,'z',6)
 cyl(tape,[-3.663,4.602,-.701],.097,.151,'z',16)
 loom(g,'starterSupply','Starter battery cable and lug','startCircuit',
  '0119-1. The heavy B/R cable goes directly from the battery positive clamp to the starter stud, independently of the relay.',
  ['battery','starter'],[[3.35,7.709,-1.21],[3.468,7.641,-.899],[3.664,7.378,.097],[3.825,7.289,1.486],[3.681,7.151,2.307],[3.501,6.576,2.476],[3.291,5.703,2.737],[3.062,4.731,3.028],[2.94,3.525,3.109],[2.738,3.301,3.152],[2.525,3.241,3.184]],.055,{connector:'0119-101',conductors:['B/R']})
 tor(terminal,[2.543,3.241,3.184],.072,.026,'x')
 cyl(tin,[2.566,3.241,3.184],.067,.062,'x',6)
 cyl(tape,[2.607,3.241,3.184],.088,.078,'x',16)
 branch(g,'starterControl','Starter relay to solenoid lead','startCircuit',
  '0119-1. R/Y starter control from F-01 to the solenoid. The ignition and clutch interlock portions of this circuit are outside this branch.',
  ['relay','starter'],[[5.258,6.855,2.617],[4.967,6.503,2.614],[4.553,6.178,2.683],[3.949,5.625,2.743],[3.517,5.323,2.862],[3.39,4.974,2.982],[3.258,4.265,2.977],[3.152,3.963,3.572],[2.82,3.652,3.789],[2.328,3.314,3.753],[2.284,3.241,3.328]],
  '0119-101',[['R/Y']],[0,0,-1])
}
