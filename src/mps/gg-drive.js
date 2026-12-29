// 2006 L3 with TC, Drive Belt mechanical diagram and Water Pump
// Removal/Installation 342469503. Pulley centres and wraps are estimated.
// Local coordinates are [z, y, signed belt radius] in 100 mm units.
// The negative radii use the back of the belt.
import {tau,cos,sin,grid,cyl,tor,rod,steel,alloy,chrome,black,seal} from '../bl/kit.js'

export function ggDrive({piece}){
 const axis=-4.006
 const route=[
  [.894,4.269,.602],  // crank
  [2.922,4.331,.515], // A/C compressor
  [2.552,6.029,.487], // steering pump
  [.546,5.43,-.253],  // idler
  [-.137,4.816,.251], // alternator
  [-.736,4.305,.234], // tensioner
  [1.620,5.082,-.375] // water pump
 ]
 const tangent=route.map(([z,y,r],i)=>{
  const [Z,Y,R]=route[(i+1)%route.length]
  return Math.atan2(Y-y,Z-z)-Math.acos((r-R)/Math.hypot(Y-y,Z-z))
 })
 piece('belt','Accessory belt, pulleys and tensioner','engine','engine',
  'Seven pulley positions. The GG drive belt illustration guides the path. Pulley spacing and belt tension remain estimates.',{drawingRows:[1]})
 const path=[]
 for(const [i,[z,y,r]] of route.entries()){
  const a=tangent.at(i-1),s=Math.sign(r),sweep=s*((s*(tangent[i]-a)+tau)%tau)
  const n=Math.ceil(Math.abs(sweep)*18)
  for(let j=0;j<=n;j++)path.push([z,y,r,a+sweep*j/n])
  if(i===6)continue
  const h=Math.abs(r)-.019
  cyl(steel,[-3.797,y,z],h*.52,.391,'x',32)
  if(i===0)cyl(steel,[-3.453,y,z],.211,.398,'x')
  cyl(black,[axis,y,z],h,.22,'x',64)
  tor(steel,[axis-.116,y,z],h*.799,.018,'x',48)
  cyl(alloy,[axis-.122,y,z],h*.51,.038,'x',32)
  cyl(chrome,[axis-.143,y,z],Math.min(.122,h*.36),.068,'x',6)
 }
 rod(steel,[-3.853,4.305,-.736],[-3.853,4.063,.059],.085,18)
 const point=(u,x,offset)=>{
  const [z,y,r,a]=path[Math.round(u*path.length)%path.length]
  const d=r+offset*Math.sign(r)
  return [axis+x,y+d*sin(a),z+d*cos(a)]
 }
 for(const s of [-1,1]){
  grid(seal,path.length,1,(u,v)=>point(u,.211*(v-.5),s*.021),s<0)
  grid(black,path.length,1,(u,v)=>point(u,.1055*s,.042*(v-.5)),s>0)
 }
 const [z,y]=route[6]
 piece('waterPump','Water pump, pulley and O-ring','cooling','cooling',
  'The timing-side pump seals against the block. Internal water passages and bolt locations require confirmation.',{drawingRows:[1,2,3]})
 const at=(x,r=0,a=0)=>[x,y+r*sin(a),z+r*cos(a)]
 cyl(alloy,at(-3.543),.235,.511,'x',42,.173)
 tor(seal,at(-3.373),.224,.018,'x',44)
 cyl(steel,at(-3.668),.261,.086,'x',40)
 cyl(steel,at(-3.829),.142,.279,'x')
 cyl(black,at(axis),.356,.225,'x',72)
 tor(steel,at(axis-.115),.31,.018,'x',56)
 cyl(alloy,at(axis-.119),.132,.041,'x',36)
 for(let i=0;i<6;i++){
  const a=i*tau/6
  rod(alloy,at(-3.68,.219,a),at(-3.873,.126,a),.041,12)
  if(i%2)continue
  cyl(steel,at(-3.728,.218,a),.039,.094,'x',6)
  cyl(alloy,at(axis-.124,.203,a),.063,.024,'x',20)
  cyl(chrome,at(axis-.149,.203,a),.051,.048,'x',6)
 }
}
