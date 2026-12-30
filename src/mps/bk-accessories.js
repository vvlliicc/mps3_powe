// 2007 Mazdaspeed3, L3 with TC. Drawing references are in qa/bk-review.csv.
// Belt radii and centre positions are a packaging study, not service dimensions.
import {tau,cos,sin,grid,box,cyl,tor,rod,steel,alloy,chrome,plastic,black,seal} from '../bl/kit.js'

function intakeMeter(piece){
 // am3zzw0000339 #2 is inserted through the air cleaner cover (#3).
 // Follow the sloping rear face of the lid rather than the suction bellows.
 piece('maf','Mass airflow and intake air temperature sensor','air','intake',
  'Combined MAF/IAT sensor and seal on the air cleaner lid. Only the mating plug and strain relief are shown.',{drawingRows:[2]})
 const x=4.759,y=7.106,z=2.81,tilt=-1.29
 const at=(dx,h,d)=>[x+dx,y+h*cos(tilt)-d*sin(tilt),z+h*sin(tilt)+d*cos(tilt)]
 const r=[tilt,0,0]
 cyl(black,at(0,-.145,0),.092,.363,r,24)
 tor(seal,at(0,-.033,0),.113,.023,[tilt+Math.PI/2,0,0])
 box(plastic,at(0,.012,0),[.539,.083,.246],.035,r)
 box(black,at(0,.096,0),[.263,.169,.232],.033,r)
 for(const s of [-1,1]){
  cyl(black,at(.209*s,.033,0),.068,.099,r,24)
  cyl(steel,at(.209*s,.089,0),.047,.034,r,16)
  for(const a of [0,1])box(seal,at(.209*s,.106,0),[a?.052:.012,.004,a?.012:.052],0,r)
 }
 box(black,at(.216,.139,0),[.282,.142,.212],.025,r)
 box(plastic,at(.302,.219,0),[.14,.034,.113],.013,r)
 box(seal,at(.352,.139,0),[.014,.103,.164],.006,r)
 box(black,at(.41,.139,0),[.17,.134,.195],.021,r)
 box(plastic,at(.399,.211,0),[.142,.041,.082],.015,r)
 for(let j=0;j<3;j++)box(seal,at(.373+.037*j,.231,0),[.022,.014,.067],.004,r)
 for(let j=0;j<4;j++)cyl(black,at(.492+.025*j,.139,0),.081-.005*j,.031,'x',18)
}

// Each signed radius chooses the contact face. Common tangents connect the
// arc endpoints directly so the belt cannot shortcut across a pulley.
function drive(piece){
 piece('belt','Accessory drive and automatic tensioner','engine','engine',
  'Seven pulley positions. Routing study based on the drive belt diagram. Accessory centres and belt tension are approximate.',{drawingRows:[1]})
 const route=[[.894,4.269,.608],[2.872,4.331,.508],[2.552,6.029,.482],
  [1.846,5.100,-.4],[.497,5.048,.195],[-.137,4.816,.224],[-.616,4.368,.205]]
 const angle=route.map(([z,y,r],i)=>{
  const [u,v,w]=route[(i+1)%route.length]
  return Math.atan2(v-y,u-z)-Math.acos((r-w)/Math.hypot(v-y,u-z))
 })
 const track=[]
 for(const [i,[z,y,r]] of route.entries()){
  const a=angle.at(i-1),s=Math.sign(r),sweep=s*((s*(angle[i]-a)+tau)%tau)
  const n=Math.ceil(Math.abs(sweep)*12)
  for(let j=0;j<=n;j++)track.push([z,y,r,a+sweep*j/n])
  if(i===3)continue
  const h=r-.019
  cyl(steel,[-3.789,y,z],h*.64,.395,'x',32)
  if(i===0)cyl(steel,[-3.453,y,z],.211,.398,'x')
  cyl(black,[-4.006,y,z],h,.221,'x',64)
  tor(steel,[-4.121,y,z],h*.837,.018,'x',48)
  cyl(alloy,[-4.118,y,z],h*.48,.03,'x',36)
  cyl(steel,[-4.144,y,z],Math.min(.136,.406*h),.058,'x',6)
 }
 rod(steel,[-3.815,4.368,-.616],[-3.815,4.052,.166],.098,16)
 // Keep each skin on one side of the common tangent, including at the
 // reverse wrap. Flipping the offset there would twist the straight spans.
 const path=(i,x,t)=>{
  const [z,y,r,a]=track[i%track.length],d=r+t
  return [-4.006+x,y+d*sin(a),z+d*cos(a)]
 }
 for(const sign of [-1,1]){
  grid(seal,track.length,1,(u,v)=>path(Math.round(u*track.length),(v-.5)*.207,sign*.021),sign<0)
  grid(black,track.length,1,(u,v)=>path(Math.round(u*track.length),sign*.1035,(v-.5)*.042),sign>0)
 }
 const [z,y]=route[3]
 piece('waterPump','Water pump, pulley and O-ring','cooling','pump',
  'Pulley, pump and block-side seal. Housing, fasteners and belt contact are illustrative.',{drawingRows:[1,2,3]})
 const at=(x,r,a)=>[x,y+r*sin(a),z+r*cos(a)]
 cyl(alloy,at(-3.589,0,0),.264,.554,'x',42,.181)
 tor(seal,at(-3.373,0,0),.255,.018,'x',44)
 cyl(steel,at(-3.668,0,0),.311,.063,'x',42)
 for(let i=0;i<6;i++){
  const a=i*tau/6
  rod(alloy,at(-3.66,.288,a),at(-3.873,.133,a),.048,10)
  if(i%2===0)cyl(steel,at(-3.725,.287,a),.048,.087,'x',6)
 }
 cyl(steel,at(-3.911,0,0),.134,.128,'x')
 cyl(black,at(-4.006,0,0),.38,.221,'x',72)
 tor(steel,at(-4.118,0,0),.338,.017,'x',56)
 cyl(alloy,at(-4.117,0,0),.133,.041,'x',36)
 for(let j=0;j<3;j++){
  cyl(alloy,at(-4.124,.231,j*tau/3),.063,.026,'x',20)
  cyl(chrome,at(-4.149,.231,j*tau/3),.05,.051,'x',6)
 }
}
export function bkAccessories({piece}){drive(piece);intakeMeter(piece)}
