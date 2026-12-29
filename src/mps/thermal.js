import {S,tau,sin,cos,grid,cyl,rod,box,tor,steel,alloy,seal,black,plastic,ivory} from '../bl/kit.js'
import {duct} from './powertrain.js'
export function coolingCircuit({piece,F,bk}){
 const z=F-2.337,fanZ=z-.449,fanPage=bk?'radiator':'fan'
 const fan=(key,label,number)=>piece(key,label,'cooling',fanPage,'',{drawingRows:[bk?2:number]})
 fan('shroud','Cooling fan carrier',6)
 for(const s of S){
  box(black,[0,4.439+s*2.024,fanZ],[10.479,.183,.532],.058)
  box(black,[s*5.044,4.439,fanZ],[.291,4.21,.531],.058)
 }
 const fans=bk?[1.727]:[-2.326,2.326]
 for(const [i,x] of fans.entries()){
  const p=[x,4.438,fanZ]
  if(i>0)fan('shroud','Cooling fan carrier',6)
  tor(plastic,p,1.946,.092)
  for(let j=0;j<5;j++){
   const a=tau*j/5
   rod(plastic,[x,4.438,fanZ-.228],[x+1.948*cos(a),4.438+1.948*sin(a),fanZ-.095],.052,8)
  }
  fan('fan'+i,'Radiator fan '+(i+1),7+i)
  cyl(plastic,p,.487,.258,'z',38)
  for(let j=0;j<7;j++){
   grid(plastic,14,6,(u,v)=>{
    const a=tau*j/7+.276*u*u+(.556-.143*u)*v
    const r=.433+1.373*u
    return [x+r*cos(a),4.438+r*sin(a),fanZ+.061+.139*(v-.5)]
   })
  }
  fan('fanMotor'+i,'Fan motor '+(i+1),9+i)
  cyl(steel,[x,4.438,fanZ-.25],.429,.169,'z',28)
  cyl(alloy,[x,4.438,fanZ-.147],.115,.102,'z',24)
  cyl(alloy,[x,4.438,fanZ-.299],.186,.119,'z',20)
 }
 if(bk){
  fan('shroud','Cooling fan carrier',6)
  box(plastic,[-2.616,4.432,fanZ],[4.754,2.894,.127],.062)
  for(let i=0;i<7;i++)box(black,[-2.596,3.302+.371*i,fanZ-.095],[4.452,.116,.155],.044)
 }
 const D=(key,label,path,r,from,to,ref='radiator')=>duct(piece,key,label,ref,path,r,from,to,seal,'cooling')
 const blockZ=bk?1.238:1.061
 piece('neck','Cylinder head water outlet','cooling',bk?'cooling':'fan','Approximate outlet position.')
 const upper=[1.506,6.319,blockZ+1.886]
 cyl(alloy,[1.436,6.319,blockZ+1.539],.286,.815,'z')
 tor(steel,upper,.21,.039)
 piece('thermostat','Thermostat housing','cooling',bk?'cooling':'thermo','Engine side of the radiator return.')
 const lower=[-2.933,3.349,blockZ+1.79]
 cyl(alloy,[-2.933,3.349,blockZ+1.521],.298,.758,'z')
 tor(steel,lower,.242,.058)
 D('upperHose','Upper radiator hose',[upper,[1.506,6.319,upper[2]+.375],[1.275,6.208,4.708],[.664,6.159,z-1.487],[.009,6.108,z-1.045],[.009,6.108,z-.616],[.009,6.108,z-.162]],.155,'neck','rad',bk?'radiator':'fan')
 D('lowerHose','Lower radiator hose',[lower,[-2.933,3.349,lower[2]+.361],[-3.275,3.327,4.305],[-3.681,2.868,z-1.408],[-3.815,2.75,z-1.13],[-3.815,2.75,z-.701],[-3.815,2.75,z-.111]],.169,'thermostat','rad')
 piece('expansion','Coolant reservoir','cooling',bk?'bottle':'radiator','Bottle contour and mount are estimates.')
 const x=bk?-5.177:-5.746
 box(ivory,[x,6.296,4.145],[1.567,1.337,1.626],.274)
 box(ivory,[x,6.396,4.145],[1.601,.097,1.693],.043)
 cyl(black,[x,7.05,4.066],.329,.269)
 for(let j=0;j<14;j++)cyl(black,[x+.321*cos(j*tau/14),7.082,4.066+.321*sin(j*tau/14)],.047,.194)
 D('ventHose','Radiator to reservoir hose',[[x,6.641,4.927],[x,6.641,5.227],[x+.695,6.48,z-1.193],[-4.532,6.192,z-.87],[-4.532,6.192,z-.451],[-4.532,6.192,z-.121]],.054,'expansion','rad')
}
