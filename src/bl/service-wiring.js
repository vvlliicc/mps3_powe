import {rearLoom,rearSocket,lampConnector} from './rear-loom.js'
import {parts,part,line,rod,cyl,box,mat,steel,seal,V,T,black,plastic,alloy} from './kit.js'
import {sillToGate} from './hatch-route.js'
import {strands,circuits,colors} from './wiring.js'
import {grounds} from './grounds.js'
import {pdf,mazda} from './bodybook.js'
const pin=id=>grounds.find(g=>g.id===id).seat
const caution='Codes from EWD 5866-1A-11H. For LHD check market variant. Approximate geometry.'
const add=(id,name,system,does,n)=>{
 const desc=does+' '+caution
 return circuits[id]={name,system,manual:pdf(n),does:desc,look:[.81,.96,.731],legs:[]}
}
function branch(c,k,a,b,col,path,n,desc){
 const w='wire_'+k,thick=k.startsWith('sysGear'),color='em'+col
 part(w,desc,desc+'. '+caution,'electro',{colors:[color],ends:[a,b],doc:pdf(n)})
 const m=mat(colors[color][1],.121,.527)
 if(c===circuits.sysReverse){
  line(m,path,.015,path.length*8,false,9)
  strands[w]=path
  for(const [p,q] of [[path[0],path[1]],[path.at(-1),path.at(-2)]]){
   const end=V(p).lerp(V(q),Math.min(.7,.05/V(p).distanceTo(V(q)))).toArray()
   rod(m,p,end,.019,12)
  }
  c.legs.push({path:[...(a==='reversePlug'?['reverse']:[]),a,w,b,...(b==='reversePlug'?['reverse']:[])]})
  return
 }
 line(m,path,thick?.063:.031,path.length*6,false,9);strands[w]=path
 for(const [p,q] of [[path[0],path[1]],[path.at(-1),path.at(-2)]]){
  let pos=t=>V(p).lerp(V(q),Math.min(.9,t/V(p).distanceTo(V(q)))).toArray()
  rod(seal,pos(0),pos(.158),.073,16);rod(steel,pos(.051),pos(.106),.08,16)
 }
 c.legs.push({path:[a,w,b]})
}
circuits.ground.legs[0].path.at(-1).node='gndG07'
circuits.ground.name='Grounds PCM · G07'
parts.ground.name='Battery ground attachment'
branch(circuits.neutral,'neutralGround','neutral','gndG06','B',[[3.858,5.436,-.18],[3.629,5.452,-.462],[3.477,5.457,-.732],[3.209,5.456,-.933],[2.943,5.454,-1.051],[2.697,5.577,-1.2405],[2.422,5.7,-1.43],[2.19,5.92,-1.018],[1.871,5.951,-.961],pin('gndG06')],155,'Neutral switch 0140-728 · G06')
const relay=circuits.sys18
relay.name='Compressor clutch A/C · 0740-301';relay.manual=pdf(221)
relay.does='F4, 7.5 A → relay R10 → C-02 → clutch. Relay control by PCM 1I shown separately. '+caution
parts.wire_sys18.doc=relay.manual;parts.wire_sys18.does=relay.does
// EWD 0740-3, F-01 A/C MAG 7.5 A to R10. The small fuse carrier
// and contacts are representative rather than a complete fuse schedule.
const fuseTap=[5.95,6.416,1.71]
part('fusebox')
box(plastic,[5.95,6.281,1.71],[.353,.28,.298],.039)
for(let x of [5.899,6.001])box(alloy,[x,6.42,1.71],[.033,.116,.067],.005)
box(mat(0x824d2f),[5.95,6.502,1.71],[.142,.087,.054],.013)
branch(relay,'sysAcF4','fusebox','ac','LG',[fuseTap,[6.082,6.841,2.198],[5.65,7.07,2.26]],221,'F4 A/C MAG 7.5 A → relay R10 · LG')

// EWD 0918-6a/b, non-SKYACTIV MTX, five-door. F50 is the EWD
// identifier. The US owner manual numbers this cabin position 11.
const f50=[6.682,5.246,-7.071]
part('fuseCabin','F-02 · cabin fuse block','Left side. METER 15 A is slot 11 on the US panel and F50 on the wiring diagram. Only this fuse is illustrated.','cabin',{doc:pdf(305),manual:'https://www.mazdausa.com/siteassets/global-resources/vehicle-resources/owner-manuals/2013/mazda3/2013-mazda3-owners-manual.pdf#page=528'})
box(black,[6.926,5.246,-7.071],[.423,1.284,1.93],.088)
box(plastic,[6.723,5.246,-7.071],[.105,1.165,1.768],.05)
for(const z of [-.056,.056])box(alloy,[6.678,5.246,-7.071+z],[.129,.054,.021],.007)
box(mat(0x1664b4),[6.593,5.246,-7.071],[.076,.064,.15],.011)
let lamps=add('sysReverse','Reverse lights · 5HB','Lighting','F-02 METER 15 A → 0918-601 → BCM 0940-01A pin 1Q and US lamps 0918-602 LH and 0918-603 RH. AU 5866-1A-11H uses 603/604. C-02, C-03, C-04 and C-20 are schematic transitions. C-20 C changes W to W/R for 5HB.',305)
const sw=[4.101,5.521,.783],inlet=[4.187,5.521,.783],tee=[5.99,5.756,-6.782]
const feed=[sw,[4.07,5.701,.902],[4.008,5.611,.581],[3.914,5.583,.367],[3.84,5.601,.178],[3.687,5.613,.131],[3.633,5.622,-.088],[3.641,5.618,-.363],[3.723,5.604,-.588],[3.776,5.562,-.739],[3.862,5.517,-.871],[3.945,5.565,-.99],[4.033,5.576,-1.151],[4.093,5.577,-1.445],[4.103,5.577,-1.971],[4.282,5.637,-2.69],[4.388,5.858,-3.396],[4.683,5.726,-4.364],[4.979,5.613,-5.062],tee]
// Both sides of the MTX switch follow the same firewall opening.
const meter=feed.slice(3,-1).reverse().map(([x,y,z])=>[x+.037,y-.009,z])
branch(lamps,'sysBackupSwitch','fuseCabin','reversePlug','Y',[f50,[6.414,5.452,-6.397],[5.239,5.589,-5.713],...meter,[3.97,5.62,.682],[4.018,5.632,.893],[4.155,5.582,.917],inlet],305,'F-02 METER → reverse switch · Y')
branch(lamps,'sysReverseBcm','reversePlug','bcm','W',[...feed,[5.819,6.015,-6.924],[5.621,6.498,-6.712]],305,'Reverse switch → BCM 0940-01A · 1Q · W')
for(let s of [-1,1]){
 const side=s>0?'L':'R',cup=rearSocket(s,'reverse'),lamp=cup.id.slice(-3),end=cup.pin(1)
 part('tail'+side)
 cyl(black,[5.43*s,8.786,-33.391],.139,.276,'z',18)
 cyl(steel,[5.43*s,8.786,-33.464],.16,.071,'z',18)
 box(plastic,[5.43*s,8.786,-33.281],[.228,.188,.135],.023)
 lampConnector(s,'reverse')
 // Both leads run through the liftgate gaiter. Keep the right branch
 // along the header rather than cutting diagonally across the glass.
 const toGate=sillToGate(s<0?1:0)
 const sideLeg=s<0?[[3.742,12.716,-30.101],[1.12,12.862,-30.087],[-1.12,12.862,-30.087],[-3.827,12.716,-30.101],[-4.598,12.691,-29.988]]:[]
 const gate=[...sideLeg,[4.935*s,12.223,-30.244],[5.33*s,11.589,-31.018],[5.707*s,10.177,-32.131],[5.656*s,9.358,-32.739],[5.531*s,8.969,-32.943],end]
 const route=[...feed,...toGate,...gate]
 branch(lamps,'sysReverse'+side,'reversePlug','tail'+side,'W',route,307,'0918-'+lamp+' · reverse light '+side+' · W → W/R')
 // Red tracer on the hatch loom after C-20.
 const spline=new T.CatmullRomCurve3(route.map(V),false,'catmullrom',.43)
 const tracer=[]
 for(let j=(route.length-gate.length-1)*6;j<=(route.length-1)*6;j++){
  const q=spline.getPoint(j/((route.length-1)*6));q.z+=.014;tracer.push(q.toArray())
 }
 line(mat(colors.emR[1]),tracer,.004,tracer.length-1,false,5)
 parts['wire_sysReverse'+side].colors.push('emR')
 const ground=[cup.pin(0),...gate.slice(0,-1).reverse(),...toGate.slice(-1)].map(([x,y,z],j)=>[x,y,z+(j?.105:0)])
 branch(lamps,'sysReGround'+side,'tail'+side,'gndG16','B',[...ground,[4.136,12.568+.05*s,-29.586],pin('gndG16').map((v,i)=>v+(i===0?.12*s:i===1?.095:0))],307,'0918-'+lamp+' · lamp '+side+' → G16 · B')
}
rearLoom({grounds,circuits,strands,colors})
let g=add('sysGear','Ground straps on A26M-R','Ground','In figure Mazda shows two attachment points. The far ends are illustrative, links to G-codes are unconfirmed.',66)
g.manual=mazda+'esicont/srvc/html/id0515l18006l4.html'
branch(g,'sysGearA','gearBond1','ground','B',[[3.9,5.457,.917],[4.484,5.309,.937],[4.816,4.923,-.512],[5.235,4.086,-2.028]],66,'No. 6 · transmission ground strap')
branch(g,'sysGearB','gearBond2','gndG06','B',[[2.469,5.457,.917],[2.195,5.726,.539],[1.758,5.914,-.399],pin('gndG06')],66,'No. 8 · transmission ground strap')
for(const id of ['wire_sysGearA','wire_sysGearB'])Object.assign(parts[id],{does:g.does,doc:g.manual})

// The AU publication used by the static review marks these rows unused.
// Retain the US emissions branches and expose the variant discrepancy.
for(const [id,pins] of [['tank',['1N','1AG']],['cv',['1AS']],['ect2',['2AP']]]){
 const note=' Market check. '+pins.join(', ')+' shown for the US layout. AU ESI id0140e5802500 leaves these positions unused. Verify against the vehicle wiring manual.'
 circuits[id].does+=note
 parts[id].does+=note
 for(const pin of pins)parts['wire_'+id+'_'+pin].does+=note
}
