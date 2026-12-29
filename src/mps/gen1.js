import {S,pi,tau,sin,cos,mix,sample,grid,box,cyl,tor,line,rod,mat,alloy,steel,chrome,black,plastic,seal,ivory,yellow,red} from '../bl/kit.js'
import {relief,wingMark} from '../bl/relief.js'
const brass=mat(0xbb8b41,.75,.28),ceramic=mat(0xf2ede0,.02,.18),aluminium=mat(0xb0b0a9,.58,.45)
const cover=mat(0x343638,.18,.54),lip=mat(0x15171b,.25,.43),zinc=mat(0x939d94,.68,.384)
const fasten=(p,m=steel,a='y',r=.064)=>{
 cyl(m,p,r*1.38,.028,a,22)
 cyl(m,p,r,.082,a,6)
}
const groove=(m,c,w,d,r,t,h)=>{
 const edge=[]
 for(const i of [0,1,2,3])for(let j=0;j<7;j++){
  const a=(i+j/6)*pi/2
  edge.push([c[0]+(w/2-r)*(i===1||i===2?-1:1)+r*cos(a),c[1]+h,c[2]+(d/2-r)*(i>1?-1:1)+r*sin(a)])
 }
 line(m,edge,t,84,true)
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
 piece('filler','Oil filler and cap','engine','lubrication')
 const cap=[bk?-3.192:-3.586,bk?7.151:7.311,z+(bk?.907:-.987)]
 cyl(aluminium,[cap[0],bk?6.997:7.104,cap[2]],.29,bk?.224:.303)
 cyl(black,cap,.312,.194)
 for(let j=0;j<18;j++)cyl(black,[cap[0]+.303*cos(j*tau/18),cap[1],cap[2]+.303*sin(j*tau/18)],.029,.161,'y',8)
 tor(seal,[cap[0],cap[1]+.101,cap[2]],.226,.017,'y')
 line(yellow,[[-.16,-.071],[.04,-.071],[.153,-.113],[.066,.049],[.007,.085],[-.097,.085],[-.16,-.071]].map(([a,b])=>[cap[0]+a,cap[1]+.111,cap[2]+b]),.013,20)
 piece('dipstick','Oil dipstick and guide tube','engine','lubrication')
 tor(yellow,[-2.819,6.83,z+2.066],.158,.043,'z',30)
 cyl(yellow,[-2.819,6.61,z+2.066],.086,.184)
 line(steel,[[-2.819,6.582,z+2.066],[-2.963,6.219,z+1.944],[-3.012,5.61,z+1.802],[-3.036,5.291,z+1.781],[-2.981,4.607,z+1.236]],.039,28)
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
 piece('cooler','Top-mounted charge air cooler','air','intake','',{drawingRows:[bk?9:4]})
 box(steel,[cx,7.584,cz],[3.392,.619,3.476],.094)
 for(let j=0;j<38;j++)box(alloy,[cx,7.912,cz+1.535-j*.083],[3.249,.056,.029])
 for(let j=0;j<58;j++)box(zinc,[cx+1.568-j*.055,7.9,cz],[.014,.026,3.168])
 for(const s of S){
  box(aluminium,[cx+1.802*s,7.546,cz],[.492,.707,3.468],.154)
  for(let j=0;j<10;j++)box(zinc,[cx+1.622*s,7.874,cz+1.441-.315*j],[.122,.109,.079],.023)
  for(const d of S)box(alloy,[cx+1.851*s,7.331,cz+d*1.641],[.447,.152,.437],.03)
 }
 piece('icCover','Gen 1 intercooler cover and grille','air','intake','Two front retainers and a mesh guard.',{drawingRows:bk?[8]:[]})
 if(!bk)return ggCover(cx,cz)
 const o=[cx,8.013,cz],wing=[cx,8.171,cz-2.033]
 for(const s of S){
  box(cover,[cx+1.884*s,8.034,cz-.129],[.738,.219,4.979],.147)
  box(cover,[cx,7.999,cz+s*2.011-(s<0?.048:0)],[4.437,.318,s<0?1.19:.979],.147)
  box(lip,[cx+2.087*s,7.662,cz-(s>0?.323:0)],[.143,.642,s>0?1.579:3.954],.062)
  box(lip,[cx-(s<0?.724:0),7.663,cz+s*2.074],[s<0?2.542:3.991,.611,.157],.078)
  const x=cx+1.733*s
  cyl(black,[x,8.141,cz+1.859],.197,.111)
  tor(lip,[x,8.194,cz+1.859],.158,.028,'y',30)
  fasten([x,8.19,cz+1.859],steel,'y',.078)
 }
 groove(lip,[cx,8.013,cz-.068],4.461,5.062,.325,.034,-.044)
 groove(cover,o,3.265,3.161,.196,.071,.094)
 groove(lip,o,3.115,2.993,.14,.043,.058)
 // Extruded ribs on the guard. The silver matrix remains visible through them.
 for(let i=-9;i<=9;i++)for(let j=-8;j<8;j++){
  const x=cx+i*.156,z=cz+(j+.5*(i%2===0?1:0))*.18
  for(let k=0;k<3;k++){
   const p=t=>[x+.104*cos(t*pi/3),8.067,z+.104*sin(t*pi/3)]
   rod(cover,p(k),p(k+1),.018,6)
  }
 }
 wingMark(chrome,wing,.861)
 relief(ivory,'MZR 2.3 DISI TURBO',[cx,8.163,cz+2.079],.162,2.417,'y',.012)
 box(cover,[cx+2.811,8.007,cz+1.044],[1.246,.249,2.889],.137)
 groove(lip,[cx+2.811,8.007,cz+1.044],1.238,2.882,.161,.039,-.066)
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
 piece('wgSolenoid','Wastegate control solenoid','air','intake','',{drawingRows:[bk?17:9]})
 cyl(black,[1.094,6.008,-1.945],.134,.438,'x')
 box(seal,[1.081,6.15,-2.036],[.275,.176,.301],.053)
 for(const s of S)cyl(zinc,[1.094+.13*s,5.983,-1.812],.051,.19,'z')
 duct(piece,'wgSource','Compressor pressure reference','turbo',[[.386,5.719,-1.501],[.649,5.855,-1.418],[.765,5.912,-1.528],[.961,5.99,-1.784]],.033,'snail','wgSolenoid')
 duct(piece,'wgReturn','Solenoid to inlet hose','turbo',[[1.229,5.981,-1.799],[1.312,6.052,-1.628],[1.608,5.899,-1.622],[1.911,5.967,-1.504]],.032,'wgSolenoid','suction')
 duct(piece,'actuatorLine','Wastegate actuator hose','turbo',[[-.447,5.93,-2.263],[-.271,6.098,-2.34],[.466,6.145,-2.284],[.791,6.054,-2.192],[.913,6.027,-2.008]],.034,'snail','wgSolenoid')
 duct(piece,'breather','Cam cover to inlet breather','intake',[[1.346,6.778,-.278],[1.538,6.912,-.324],[2.052,6.997,-.437],[2.52,6.693,-.78],[2.783,6.398,-.864]],.068,'camCover','suction')
}

// GG air guide. The skirt extends over the manifold with two recessed
// retainers in the forward lip. The cooler core stays independently selectable.
function ggCover(cx,cz){
 const rim=mat(0x262728,.08,.59)

 for(const s of S){
  box(cover,[cx+1.992*s,8.079,.97],[.888,.146,6.389],.107)
  box(lip,[cx+2.344*s,7.739,s>0?.026:1.283],[.153,.557,s>0?1.809:5.141],.069)
  box(cover,[cx+2.277*s,7.551,3.352],[.23,.735,1.474],.114)
  box(rim,[cx,7.497,s<0?-1.247:3.975],[s<0?2.682:4.391,.552,.172],.086)
 }
 box(cover,[cx,7.993,-1.585],[4.737,.306,1.324],.141)
 box(cover,[cx,7.961,3.201],[4.83,.368,1.979],.168)
 box(rim,[cx,7.539,4.008],[4.702,.715,.242],.119)
 box(lip,[cx,7.159,3.944],[4.76,.124,.418],.052)
 box(rim,[cx,7.88,-2.317],[4.217,.258,.406],.122)
 groove(lip,[cx,7.947,.946],4.84,6.462,.312,.046,-.014)
 groove(rim,[cx,8.124,.948],4.662,6.259,.269,.034,.015)
 groove(cover,[cx,8.015,cz],3.294,3.207,.189,.077,.094)
 groove(lip,[cx,8.013,cz],3.14,3.039,.144,.042,.062)
 for(let i=-8;i<=8;i++)for(let j=-6;j<=6;j++){
  const x=cx+i*.181,z=cz+(j+(i%2===0?.5:0))*.221
  const p=k=>[x+.122*cos(k*pi/3),8.058,z+.128*sin(k*pi/3)]
  for(let k=0;k<3;k++)rod(cover,p(k),p(k+1),.023,7)
 }
 for(const s of S){
  const x=cx+s*1.807
  cyl(rim,[x,8.156,3.283],.215,.117,'y',32,.244)
  tor(lip,[x,8.219,3.283],.159,.051,'y',28)
  fasten([x,8.224,3.283],zinc,'y',.084)
 }
 wingMark(chrome,[cx,8.154,-1.582],.889)
 relief(ivory,'MZR 2.3 DISI TURBO',[cx,8.151,3.365],.184,2.718,'y',.011)
 box(cover,[cx+3.157,7.993,2.357],[1.397,.151,3.606],.112)
 box(rim,[cx+3.157,7.791,3.631],[1.397,.253,1.062],.122)
 groove(lip,[cx+3.157,7.995,2.357],1.385,3.598,.136,.023,-.041)
}
