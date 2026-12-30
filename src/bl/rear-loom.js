// 2013 US 5-door 2.3 DISI. Drawing rows face the harness with latch up.
// Values are circuit colours. Linear pitch and centre points are estimates.
import {V,part,parts,mat,line,box,cyl,tor,rod,black,steel,plastic} from './kit.js'
import {pdf} from './bodybook.js'
import {sillToGate} from './hatch-route.js'
const lock=mat(0x383b3d,.1,.55),yellow=mat(0xe5b534),grey=mat(0x84878a),terminal=mat(0xb99e58,.69,.314)
const us='https://workshop-manuals.com/mazda/3_bl_2011_2013/electrical/wiring_diagrams/oem_wiring_system/'
const sheet=name=>us+'body_accessories/lighting_systems/'+name+'/'
const pages={turn:sheet('turn_and_hazard_warning_light'),stop:sheet('brake_light_high_mount_brake_light'),
 tail:sheet('license_plate_light_parking_light_taillight'),reverse:sheet('back_up_light'),earth:us+'power_ground_common_connector/ground_point/'}
const offset=([x,y,z],dx,dy,dz)=>[x+dx,y+dy,z+dz]
export function rearSocket(s,kind){
 const left=s>0
 const [id,row,centre]={
  stop:[left?'301':'302',[null,'B','G','O'],[7.801*s,8.376,-31.929]],
  turn:[left?'504':'505',[null,'B',left?'GY':'Y'],[7.921*s,8.107,-32.035]],
  reverse:[left?'602':'603',['B','W/R'],[5.43*s,8.786,-33.139]]
 }[kind]
 const pin=i=>offset(centre,.059*(i-(row.length-1)/2),0,0)
 return {id:'0918-'+id,row,centre,pin}
}
export function lampConnector(s,kind){
 const {id,row,centre,pin}=rearSocket(s,kind),lamp=parts['tail'+(s>0?'L':'R')]
 const plugs=lamp.lampPlugs??=[]
 plugs.push({role:kind,number:id,row})
 lamp.search=(lamp.search||'')+' '+id
 const w=.059*row.length+.059
 box(kind==='stop'?yellow:grey,offset(centre,0,0,-.117),[w,.157,.18],.012)
 box(lock,offset(centre,0,.087,-.131),[.109,.034,.142],.008)
 box(plastic,offset(centre,0,0,-.03),[w-.032,.102,.024],.008)
 for(const [i,code] of row.entries()){
  const p=pin(i)
  box(black,offset(p,0,0,-.017),[.052,.077,.014],.002)
  if(code){
   cyl(lock,offset(p,0,0,-.008),.024,.041,'z',16)
   tor(terminal,p,.018,.004,'z',16,6)
  }
 }
}
export function rearLoom({grounds,circuits,strands,colors}){
 circuits.sysReverse.manual=pages.reverse
 const notes=' US MY2013 five-door. Locations, bend radii and cavity pitch are schematic.'
 const circuit=(id,name,does,ref)=>{
  const c=circuits[id]??={legs:[],look:[.58,.42,-1]}
  Object.assign(c,{name,system:'Lighting',manual:pages[ref],does:does+notes})
  return c
 }
 const stop=circuit('sysStop','Brake lamps · 0918-7','F23 STOP 15 A → C-06 C → 0918-701. G leaves C-06 B for the PCM 1AB input and C-04 N for the rear lamps.','stop')
 const tail=circuit('sysTail','Position lights · 0918-3','F35 TAIL 15 A and R13 → C-04 W → both outer lamps. The number plate branch is outside this view.','tail')
 const earth=circuit('sysRearGround','Rear grounds · R and R2','G13 bonds the left lamps to the body. C-20 N joins the liftgate return at G16. The right lamps share G14 and G15.','earth')
 const pin=(n,dx=0,dy=.095)=>offset(grounds.find(g=>g.code==='G'+n).seat,dx,dy,0)
 const wire=(c,id,a,b,desc,col,path,n)=>{
  const w='wire_sys'+id,key='em'+col
  part(w,desc,c.does,'electro',{colors:[key],ends:[a,b],doc:pdf(n),manual:c.manual})
  strands[w]=path
  const jacket=mat(colors[key][1],.16,.47)
  line(jacket,path,.015,path.length*8,false,9)
  for(const [p,q] of [[path[0],path[1]],[path.at(-1),path.at(-2)]]){
   const end=V(p).lerp(V(q),Math.min(.7,.058/V(p).distanceTo(V(q)))).toArray()
   rod(jacket,p,end,.019,12)
  }
  c.legs.push({path:[a,w,b]})
 }
 const run=[[5.633,6.853,2.651],[5.405,6.865,2.561],[5.394,6.863,1.775],[5.27,6.966,1.619],[5.053,7.173,1.543],[4.819,7.312,1.423],[4.448,7.229,1.116],[4.349,6.792,.917],[4.147,6.092,.655],[3.973,5.653,.554],
  ...strands.wire_sysReverseBcm.slice(3,-3)]
 const switchG=strands.wire_brake_1AB.at(-1),leave=[switchG,[3.927,5.562,-6.204],[4.206,5.886,-6.181],[5.174,6.366,-6.419]]
 // Separate positions at F-01. These illustrate the two circuits only.
 part('fusebox')
 const feeds=[5.739,5.989].map((x,i)=>{
  box(plastic,[x,6.737,2.792],[.202,.28,.298],.027)
  box(mat(0x2365a2),[x,6.919,2.792],[.142,.115,.064],.012)
  for(const dx of [-.05,.05])box(steel,[x+dx,6.869,2.792],[.028,.143,.059])
  return [x,6.909,2.789]
 })
 wire(stop,'StopF23','fusebox','brake','F23 STOP → 0918-701 · LG','LG',[feeds[0],...run,[5.199,5.627,-5.674],[4.363,5.746,-6.102],[4.058,5.572,-6.184],[3.98,5.267,-6.293]],309)
 for(const s of [1,-1]){
  const side=s>0?'L':'R',lamp='tail'+side,turn=rearSocket(s,'turn'),both=rearSocket(s,'stop'),num=s>0?29:21
  const stream='wire_sys'+num,clock='0940-01E '+(s>0?'5E':'5C')
  const c=circuit('sys'+num,'Rear indicator '+side+' · '+turn.id,'BCM '+clock+' → '+turn.id+' · '+turn.row[2]+'.','turn')
  Object.assign(parts[stream],{name:c.name,does:c.does,doc:pdf(303),manual:c.manual})
  const original=strands[stream].slice(1,-3)
  const route=(d,to)=>[...original.map(([x,y,z])=>[x,y+d,z]),[6.947*s,8.274+d,-31.417],offset(to,0,d>.05?.076:-.015,.139),to]
  wire(stop,'Stop'+side,'brake',lamp,both.id+' · brake '+side+' · G','G',[...leave,...route(.049,both.pin(2))],309)
  wire(tail,'Tail'+side,'fusebox',lamp,both.id+' · tail '+side+' · O','O',[feeds[1],...run.map(p=>offset(p,-.017,.011,0)),[5.079,5.638,-5.583],[5.246,6.115,-6.223],...route(.099,both.pin(3))],297)
  const back=(p,dy)=>[p,offset(p,0,0,.11),[6.942*s,8.215+dy,-31.375],[5.773*s,7.977+dy,-30.547],[5.615*s,7.901+dy,-28.794]]
  const turnEarth=s>0?13:15,stopEarth=s>0?13:14
  wire(earth,'TurnGround'+side,lamp,'gndG'+turnEarth,turn.id+' · indicator '+side+' → G'+turnEarth,'B',[...back(turn.pin(1),-.082),pin(turnEarth,-s*.12)],73)
  const arch=sillToGate(4).slice(3,13).reverse().map(([x,y,z])=>[-x,y,z])
  if(s<0)arch.splice(-1,1,[-6.893,3.188,-12.956],[-6.276,2.747,-12.264])
  wire(earth,'StopGround'+side,lamp,'gndG'+stopEarth,both.id+' · stop / tail '+side+' → G'+stopEarth,'B',
   [...back(both.pin(1),.066),...(s<0?arch:[]),pin(stopEarth,s>0?-.10:-.11,.11)],73)
  for(const prefix of ['Reverse','ReGround'])parts['wire_sys'+prefix+side].manual=pages.reverse
 }
 const bridge=sillToGate(3.52).slice(13)
 wire(earth,'HatchBond','gndG13','gndG16','G13 → C-20 N → G16 · liftgate bond','B',[pin(13,-.145,.117),...bridge,pin(16,.12,.154)],73)
 const right=sillToGate(4.47).slice(4,13).map(([x,y,z])=>[-x,y,z])
 wire(earth,'RearBond','gndG14','gndG15','G14 / G15 · right rear common return','B',[pin(14,.12),[-6.254,2.713,-12.028],[-6.937,3.213,-13.254],...right,pin(15,.144,.086)],73)
}
