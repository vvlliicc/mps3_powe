import {parts,part,line,rod,cyl,box,mat,steel,seal,V} from './kit.js'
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
branch(circuits.neutral,'neutralGround','neutral','gndG06','B',[[3.858,5.436,-.18],[3.493,5.342,-.424],[2.605,5.402,-1.386],[1.909,5.662,-1.548],pin('gndG06')],155,'Neutral switch 0140-728 · G06')
const relay=circuits.sys18
relay.name='Compressor clutch A/C · 0740-301';relay.manual=pdf(221)
relay.does='F4, 7.5 A → relay R10 → C-02 → clutch. Relay control by PCM 1I shown separately. '+caution
parts.wire_sys18.doc=relay.manual;parts.wire_sys18.does=relay.does
branch(relay,'sysAcF4','fusebox','ac','R',[[5.95,6.416,1.71],[6.082,6.841,2.198],[5.65,7.07,2.26]],221,'Fuse F4 → relay R10 · illustrative color')
let lamps=add('sysReverse','Reverse lights · 5HB','Lighting','F50 METER → 0918-601 → lamps 0918-603/604. Intermediate connectors C-02, C-04, C-20 combined in this view.',305)
const sw=[4.144,5.482,.513]
branch(lamps,'sysBackupSwitch','fusebox','reverse','Y',[[5.95,6.416,1.71],[5.073,6.114,2.065],[4.308,5.579,1.676],sw],305,'F50 → reverse switch')
for(let s of [-1,1]){
 let side=s>0?'L':'R',end=[5.352*s,8.334,-33.497]
 branch(lamps,'sysReverse'+side,'reverse','tail'+side,'W',[sw,[3.251,5.167,-1.367],[4.462,5.948,-4.767],[5.99,5.756,-6.782],[6.478,3.102,-8.732],[6.59,2.623,-18.245],[6.366,3.849,-21.472],[6.438,5.588,-25.066],[6.414,5.302,-30.565],[6.221*s,5.953,-32.244],[5.48*s,7.141,-33.109],end],307,'Reverse light wire · '+side)
 branch(lamps,'sysReGround'+side,'tail'+side,'gndG16','B',[end,[5.638*s,7.056,-33.078],[6.347*s,5.564,-32.077],[6.369,5.043,-31.465],pin('gndG16')],307,'Tail lamp '+side+' · G16')
}
let g=add('sysGear','Ground straps on A26M-R','Ground','In figure Mazda shows two attachment points. The far ends are illustrative, links to G-codes are unconfirmed.',66)
g.manual=mazda+'esicont/srvc/html/id0515l18006l4.html'
branch(g,'sysGearA','gearBond1','ground','B',[[3.9,5.457,.917],[4.484,5.309,.937],[4.816,4.923,-.512],[5.235,4.086,-2.028]],66,'No. 6 · transmission ground strap')
branch(g,'sysGearB','gearBond2','gndG06','B',[[2.469,5.457,.917],[2.195,5.726,.539],[1.758,5.914,-.399],pin('gndG06')],66,'No. 8 · transmission ground strap')
for(const id of ['wire_sysGearA','wire_sysGearB'])Object.assign(parts[id],{does:g.does,doc:g.manual})
