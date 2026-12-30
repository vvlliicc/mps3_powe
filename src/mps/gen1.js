import {S,pi,tau,sin,cos,mix,sample,grid,box,cyl,tor,line,rod,mat,alloy,steel,chrome,black,plastic,seal,ivory,yellow,red} from '../bl/kit.js'
import {coreMatrix,chargeShell} from './gen1-shell.js'
const brass=mat(0xbb8b41,.75,.28),ceramic=mat(0xf2ede0,.02,.18),aluminium=mat(0xb0b0a9,.58,.45)
const zinc=mat(0x939d94,.68,.384)
const fasten=(p,m=steel,a='y',r=.064)=>{
 cyl(m,p,r*1.38,.028,a,22)
 cyl(m,p,r,.082,a,6)
}
// Ignition locations 1–2 and fuel system locations 1–4, by chassis.
// These are separate models and are never attached to the BL variant.
export function firstHead(g,duct,x,z){
 const {piece,bk}=g
 const wells=.894
 piece('camCover','Gen 1 cam cover and breather','engine','engine')
 box(steel,[x,6.586,z],[5.202,.072,3.274],.032)
 box(aluminium,[x,6.696,z],[5.147,.188,3.232],.087)
 for(const s of S){
  box(aluminium,[x,6.797,wells+s*.723],[4.975,.336,.739],.157)
  for(let i=0;i<7;i++){
   const a=[x-2.34+i*.78,6.822,z+1.477*s]
   cyl(aluminium,a,.136,.158)
   fasten([a[0],6.928,a[2]],zinc)
  }
  for(let i=0;i<4;i++)box(aluminium,[x+(i-1.5)*1.016,6.889,wells+s*.729],[.074,.172,.743],.034)
 }
 box(aluminium,[-3.146,6.859,z],[.607,.389,2.889],.181)
 // BK owner 8-17 (turbo only) and GG 8-11 locate the service points.
 // The riser and guide are shaped to the model, not tube bending data.
 if(bk){
  box(aluminium,[-3.331,6.924,1.254],[.69,.293,2.287],.152)
  for(const f of [.757,1.658,2.232]){
   cyl(aluminium,[-3.593,6.978,f],.133,.203)
   fasten([-3.593,7.101,f],zinc)
  }
  box(zinc,[-3.408,7.03,1.238],[.073,.107,1.979],.041)
 }
 piece('filler','Oil filler and cap','engine','lubrication')
 const ox=bk?-3.47:-3.646,oy=bk?7.253:7.311,oz=bk?.298:z-.987
 cyl(aluminium,[ox,oy-.221,oz],.301,.282,'y',40,.337)
 tor(zinc,[ox,oy-.099,oz],.289,.024,'y')
 cyl(black,[ox,oy,oz],.309,.198,'y',48)
 for(let j=0;j<16;j++){
  const a=tau*j/16
  box(plastic,[ox+.301*cos(a),oy,oz+.301*sin(a)],[.056,.187,.079],.018,[0,-a,0])
 }
 tor(seal,[ox,oy+.096,oz],.276,.016,'y')
 const mark=pts=>line(yellow,pts.map(([a,b])=>[ox+a,oy+.107,oz+b]),.01,pts.length*3)
 mark([[-.142,-.055],[-.142,.042],[-.016,.074],[.102,-.031],[.164,-.06],[.071,-.048],[.029,-.055],[-.142,-.055]])
 mark([[-.142,-.047],[-.206,-.063],[-.214,.008],[-.145,.024]])
 mark([[-.069,-.055],[-.069,-.123]])
 mark([[-.126,-.124],[-.014,-.124]])
 cyl(yellow,[ox+.171,oy+.104,oz+.002],.018,.012,'y',14)
 for(const s of S)mark([[-.104,.147+.026*s],[.092,.147+.026*s]])
 piece('dipstick','Oil dipstick and guide tube','engine','lubrication')
 const dx=bk?-2.457:-2.531,dz=bk?5.471:5.502
 tor(yellow,[dx,6.862,dz],.193,.045,[-.892,-.097,.131],36,12)
 rod(yellow,[dx,6.609,dz-.205],[dx+.018,6.734,dz+.142],.072,24,.084)
 tor(yellow,[dx,6.64,dz-.185],.081,.018,[1.962,0,0],26)
 line(steel,[[dx,6.654,dz-.183],[dx-.024,6.534,dz-.257],[-2.708,6.49,4.535],
  [-2.793,6.55,3.956],[-2.805,6.605,z+2.165],[-2.819,6.582,z+2.066]],.039,36)
 line(steel,[[-2.819,6.582,z+2.066],[-2.963,6.219,z+1.944],
  [-3.012,5.61,z+1.802],[-3.036,5.291,z+1.781],[-2.981,4.607,z+1.236]],.039,28)
 const hp=[2.105,6.81,z-.207]
 piece('pumpHP','Cam-driven high-pressure fuel pump','fuelRail','hpfp','Fuel location index · 4.')
 cyl(zinc,[1.892,6.736,hp[2]],.257,.677,'x',28)
 cyl(aluminium,hp,.236,.707)
 for(const d of [-.188,.205,.308])cyl(steel,[hp[0],hp[1]+d,hp[2]],.256,.046)
 for(const s of S)fasten([1.893,6.582,hp[2]+s*.306],zinc,'x')
 cyl(black,[hp[0],7.132,hp[2]],.182,.209)
 box(black,[2.347,7.136,hp[2]],[.29,.145,.247],.05)
 cyl(brass,[2.343,6.803,hp[2]],.106,.238,'x',6)
 piece('rail','DISI fuel delivery pipe','fuelRail','fuel','',{drawingRows:[2]})
 const railZ=z+1.824,ry=6.428
 cyl(zinc,[x,ry,railZ],.092,3.89,'x',36)
 for(const s of S){
  cyl(alloy,[x+s*1.951,ry,railZ],.115,.11,'x',6)
  box(zinc,[x+s*1.042,ry-.031,railZ-.116],[.173,.121,.339],.046)
  fasten([x+s*1.042,ry+.036,railZ-.134])
 }
 piece('fuelSensor','Fuel pressure sensor','fuelRail','fuel','',{drawingRows:[3]})
 cyl(brass,[x-2.079,ry,railZ],.131,.182,'x',6)
 box(black,[x-2.242,ry,railZ],[.217,.219,.246],.047)
 duct(piece,'pressureLine','High-pressure fuel pipe','hpfp',[[2.078,6.536,hp[2]+.134],[1.992,6.514,hp[2]+.401],[1.808,6.484,z+1.312],[1.725,6.486,railZ],[1.296,6.444,railZ],[1.093,ry,railZ]],.039,'pumpHP','rail',zinc,'fuelRail')
 for(let i=0;i<4;i++){
  const n=i+1,u=x+(i-1.5)*1.019
  piece('injector'+n,'Direct injector '+n,'fuelRail','fuel','',{drawingRows:[1]})
  const a=[u,ry,railZ],b=[u,6.232,z+1.325]
  rod(zinc,a,b,.091,18,.06)
  cyl(alloy,a,.124,.155,'x')
  box(black,[u,ry+.076,railZ+.102],[.168,.127,.179],.038)
  piece('plug'+n,'Spark plug '+n,'ignition','ignition','',{drawingRows:[2]})
  const y=6.468
  cyl(steel,[u,y,wells],.069,.206,'y',24)
  for(let k=0;k<10;k++)tor(zinc,[u,y-.091+k*.019,wells],.069,.006,'y',20,5)
  cyl(chrome,[u,y+.15,wells],.091,.103,'y',6)
  cyl(ceramic,[u,y+.243,wells],.057,.165)
  for(let k=0;k<5;k++)tor(ceramic,[u,y+.242+k*.019,wells],.056,.009,'y',24,6)
  cyl(steel,[u,y+.345,wells],.028,.052)
  cyl(ceramic,[u,y-.115,wells],.03,.036)
  cyl(steel,[u,y-.14,wells],.009,.025)
  line(steel,[[u+.056,y-.091,wells],[u+.055,y-.158,wells],[u+.036,y-.169,wells],[u+.017,y-.169,wells],[u,y-.169,wells]],.009)
  piece('coil'+n,'Ignition coil '+n,'ignition','ignition','',{drawingRows:[1]})
  cyl(seal,[u,6.831,wells],.122,.259)
  tor(black,[u,6.819,wells],.167,.038,'y',30)
  box(black,[u,6.968,wells],[.452,.191,.49],.068)
  box(plastic,[u,7.064,wells],[.265,.035,.262],.017)
  box(black,[u+.241,6.941,wells+.112],[.312,.102,.168],.036)
  fasten([u+.326,7.011,wells+.112],zinc,'y',.052)
  box(plastic,[u,6.986,wells-.337],[.26,.129,.192],.029)
  for(const d of [-.044,.007,.058])box(seal,[u,7.057,wells-.339+d],[.187,.028,.025])
 }
 piece('coilLoom','Coil harness · engine branch','ignition','ignition','Routing is illustrative. Connector pins have not been mapped.')
 const row=wells-.968
 line(seal,[[-2.446,7.128,row],[-1.39,7.128,row],[1.376,7.128,row],[1.805,7.146,row+.218],[2.413,7.154,hp[2]-.384],[2.359,7.125,hp[2]-.093]],.055,50)
 for(let i=0;i<4;i++){
  const u=x+(i-1.5)*1.019
  for(const s of S)line(s===1?seal:steel,[[u+s*.043,6.989,wells-.39],[u+s*.043,7.109,wells-.606],[u+.014,7.129,row]],.022,13)
  tor(plastic,[u+.034,7.122,row],.062,.018,'x',18)
 }
}

// Top-mounted intercooler. The cover and core can be removed independently.
// The Gen 1 air scoop is ducted under the bonnet, unlike the exposed BL inlet.
export function chargeCooler({piece,bk},cx,cz){
 piece('cooler','Top-mounted charge air cooler','air','intake','Flat tubes, folded fins and mounting feet. Support profiles and bolt centres are estimates.',{drawingRows:[bk?9:4]})
 box(steel,[cx,7.584,cz],[3.392,.619,3.476],.094)
 coreMatrix(cx,cz)
 for(const s of S){
  box(aluminium,[cx+1.802*s,7.546,cz],[.492,.707,3.468],.154)
  for(let j=0;j<10;j++)box(zinc,[cx+1.622*s,7.874,cz+1.441-.315*j],[.122,.109,.079],.023)
  for(const d of S)box(alloy,[cx+1.851*s,7.331,cz+d*1.641],[.447,.152,.437],.03)
 }
 // Keep the support feet with the cooler when the moulded cover lifts.
 // These are packing studies of the end-tank ears in BK 374734827 and
 // GG 334911165. The drawings do not dimension the lower mounting pads.
 for(const [x,z,side] of [[cx-1.838,cz-1.39,-1],[cx-1.838,cz+1.48,-1],[cx+1.599,cz+1.514,1]]){
  const footX=side<0?x-.173:x-.114
  const p=[footX,7.236,z]
  // Land the rear foot on the raised cam rib and the front pair on the flat face.
  const rear=z<cz,baseX=side<0?-2.698:footX,baseZ=rear?.112:cz+1.48
  const y0=rear?6.965:6.79,y1=rear?7.188:7.09
  cyl(aluminium,[baseX,(y0+y1)/2,baseZ],.115,y1-y0,'y',24,.129)
  rod(aluminium,[baseX,y1-.072,baseZ],p,.093,18,.122)
  cyl(steel,p,.159,.11)
  tor(seal,[footX,7.285,z],.108,.043,'y',26)
  box(aluminium,[x,7.321,z],[.463,.121,.288],.044)
  tor(zinc,[footX,7.387,z],.092,.021,'y',22)
  cyl(alloy,[footX,7.411,z],.076,.073,'y',6)
  cyl(steel,[footX,7.451,z],.048,.037)
 }
 for(const s of S){
  const x=cx+s*1.804
  box(zinc,[x,7.899,cz],[.254,.032,3.191],.013)
  for(let i=0;i<12;i++)box(aluminium,[x-.035*s,7.915,cz-1.43+i*.26],[.136,.034,.066],.016)
  for(const k of S){
   const p=[x,7.924,cz+k*1.512]
   cyl(steel,p,.088,.031)
   cyl(zinc,[x,7.952,p[2]],.053,.046,'y',6)
  }
 }
 piece('icCover','Gen 1 intercooler cover and grille','air','intake','Two recessed front retainers and an open grille. Select Shroud off to see the tubes and fins underneath.',{drawingRows:bk?[8]:[]})
 chargeShell(bk,cx,cz)
}

// Mazda 3 (BK) control diagram 555509635 and Mazda 6 (GG) 465643780.
// The compressor reference goes to the diaphragm canister. Its other port
// feeds the bleed solenoid. There are only two air ports on the solenoid.
// No clocking angle or hose length is inferred from these projections.
function wastegate({piece,bk}){
 const B=[-.506,6.231,-2.484],A=[.985,6.217,-1.879],inlet=[1.207,6.217,-1.879]
 const pressure=[-.506,5.717,-2.491],tap=[.369,5.357,-2.405]
 function nipple([x,y,z],sign=1){
  cyl(zinc,[x,y-sign*.047,z],.03,.216,'y',18)
  cyl(brass,[x,y+sign*.029,z],.037,.029,'y',18)
  cyl(steel,[x,y-sign*.019,z],.048,.028,'y',6)
 }
 piece('snail','Turbocharger','air','intake')
 rod(zinc,[.282,5.303,-2.267],tap,.043,18)
 tor(brass,tap,.035,.011,'z',24)

 // Actuator inspection figures 476482216 (BK) and 452119908 (GG)
 // isolate one connection and temporarily plug the second for the test.
 piece('wgActuator','Wastegate actuator and linkage','air','wgActuatorCheck',
  'Two pressure connections on the diaphragm housing. The service test plug is removed in the installed view. Static linkage only.',
  {pressurePorts:[pressure,B]})
 const y=5.972,z=-2.463
 cyl(alloy,[-.699,y,z],.222,.615,'x',36)
 cyl(zinc,[-.436,y,z],.197,.132,'x',36,.224)
 cyl(zinc,[-.986,y,z],.217,.123,'x',36,.144)
 for(const x of [-.861,-.824])tor(steel,[x,y,z],.224,.015,'x',36)
 cyl(steel,[-1.051,y,z],.082,.124,'x',18)
 rod(steel,[-1.062,y,z],[-1.388,5.523,-1.894],.032,14)
 rod(zinc,[-1.213,5.764,-2.199],[-1.304,5.639,-2.041],.06,6)
 rod(steel,[-1.388,5.523,-1.894],[-1.103,5.413,-1.887],.055,14)
 cyl(zinc,[-1.383,5.524,-1.894],.076,.12,'x',20)
 fasten([-1.434,5.524,-1.894],steel,'x',.046)
 box(steel,[-.74,5.748,-2.317],[.221,.108,.292],.015)
 rod(steel,[-.74,5.738,-2.263],[-.74,5.602,-2.227],.066,8)
 nipple(B)
 nipple(pressure,-1)

 piece('wgSolenoid','Wastegate control solenoid','air','intake',
  'Two-port bleed valve between the actuator and the compressor inlet. Port orientation is estimated.',
  {drawingRows:[bk?17:9],airPorts:[A,inlet]})
 cyl(black,[1.094,6.008,-1.945],.134,.438,'x',28)
 for(const s of S)tor(plastic,[1.094+s*.177,6.008,-1.945],.133,.017,'x',24)
 box(seal,[1.081,6.15,-2.036],[.275,.176,.301],.053)
 box(plastic,[1.094,6.089,-1.879],[.367,.108,.129],.025)
 nipple(A)
 nipple(inlet)
 // Bent support from the valve to the compressor side.
 box(steel,[1.059,5.868,-1.947],[.233,.042,.164],.011)
 rod(steel,[1.095,5.868,-1.947],[.464,5.511,-1.958],.052,8)
 cyl(zinc,[.459,5.515,-1.954],.071,.115,'x',6)

 // The spring clip wraps around the hose. Its nearest edge is measured
 // from the hose end, not the nipple shoulder or the clip centre.
 function clip([x,y,z],sign,offset,angle){
  const h=y+sign*(offset+.022)
  cyl(zinc,[x,h,z],.045,.044,'y',24)
  for(const s of S){
   const a=angle+s*.199
   box(steel,[x+.058*cos(a),h+s*.009,z+.058*sin(a)],[.038,.022,.011],.002,[0,-a,0])
  }
 }
 function hose(key,title,section,info,connects,points){
  piece(key,title,'air',section,info,{connects,ends:[points[0],points.at(-1)]})
  line(seal,points,.035,points.length*11,false,16)
 }
 hose('wgSource','Compressor to wastegate actuator','boostLayout',
  'Pressure reference to the actuator. The bleed-control hose is separate.',
  ['snail','wgActuator'],[tap,[.406,5.362,-2.557],[.191,5.428,-2.711],[-.316,5.453,-2.645],[-.499,5.463,-2.576],[-.506,5.563,-2.491],pressure])
 clip(pressure,-1,.029,.434)
 tor(steel,[.383,5.359,-2.464],.036,.009,'z',22)
 hose('wgReturn','Solenoid to inlet hose','boostLayout',
  'Bleed hose to the suction duct upstream of the compressor.',
  ['wgSolenoid','suction'],[inlet,[1.207,6.346,-1.879],[1.362,6.405,-1.784],[1.587,6.344,-1.701],[1.764,6.229,-1.638]])
 clip(inlet,1,.031,.25)
 rod(steel,[1.665,6.299,-1.675],[1.695,6.279,-1.664],.046,18)
 rod(plastic,[1.706,6.265,-1.659],[1.796,6.208,-1.626],.059,20)
 hose('actuatorLine','Wastegate actuator to control valve',bk?'turboMount':'intake',
  (bk?'375031176':'334971277')+' detail A at the solenoid and B at the actuator. Model clip setbacks 2.0 and 2.5 mm. Rotation remains illustrative.',
  ['wgActuator','wgSolenoid'],[B,[-.506,6.365,-2.484],[-.314,6.417,-2.507],[.246,6.476,-2.469],[.662,6.541,-2.382],[.957,6.551,-2.133],[.985,6.436,-1.879],A])
 clip(A,1,.02,2.41)
 clip(B,1,.025,-.28)
}

export function recirculation({piece,bk},duct,cx,cz){
 piece('bypass','Air bypass valve','air','intake','Outlet branch returns air to the pre-compressor duct.',{drawingRows:[bk?10:5]})
 const h=cz+1.162
 cyl(alloy,[1.973,7.036,h],.286,.403)
 tor(steel,[1.973,6.859,h],.236,.046,'y')
 cyl(steel,[1.973,6.778,h],.176,.167)
 for(const s of S)fasten([1.973+s*.249,7.102,h+.17])
 rod(zinc,[1.973,7.261,h],[1.973,7.461,h],.188)
 duct(piece,'recirc','Bypass return hose','intake',[[1.974,6.957,h-.19],[2.055,6.913,h-.415],[2.761,6.85,h-.707],[3.079,6.843,.282],[3.128,6.57,-.475]],.128,'bypass','suction')
 duct(piece,'vacuum','Bypass valve reference hose','intake',[[2.051,6.789,h+.068],[2.178,6.561,h+.423],[2.046,6.262,h+.985],[2.079,6.032,h+1.623],[1.682,5.765,h+2.033],[1.28,5.311,h+2.193],[1.23,4.774,h+2.017],[1.165,4.511,h+1.837]],.037,'bypass','manifold')
 wastegate({piece,bk})
 duct(piece,'breather','Cam cover to inlet breather','intake',[[1.346,6.778,-.278],[1.538,6.912,-.324],[2.052,6.997,-.437],[2.52,6.693,-.78],[2.783,6.398,-.864]],.068,'camCover','suction')
}
