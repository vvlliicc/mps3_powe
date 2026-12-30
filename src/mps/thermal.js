import {bkCooling,bkHVAC,bkOutlet} from './bk-cooling.js'
import {ggBottle} from './gg-bay.js'
import {S,tau,sin,cos,grid,cyl,rod,line,box,tor,steel,alloy,seal,black,plastic} from '../bl/kit.js'
import {duct} from './powertrain.js'
export function coolingCircuit({piece,F,bk}){
 const z=F-2.337,fanZ=z-.449,fanPage=bk?'radiator':'fan'
 const fan=(key,label,number)=>piece(key,label,'cooling',fanPage,'',{drawingRows:[bk?2:number]})
 fan('shroud','Cooling fan carrier',6)
 for(const s of S){
  // Leave an opening for the GG filler neck in the upper fan carrier.
  if(!bk&&s>0){
   for(const [l,h] of [[-5.2395,.982],[1.42,5.2395]])box(black,[(l+h)/2,6.463,fanZ],[h-l,.183,.532],.058)
  }else box(black,[0,4.439+s*2.024,fanZ],[10.479,.183,.532],.058)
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
 piece('neck',bk?'Cylinder head water outlet case and gasket':'Cylinder head water outlet','cooling','head',bk?'Case, gasket and hose fittings. Port orientation, fastener positions and internal passages are provisional.':'Approximate outlet position.',{drawingRows:[1]})
 const upper=[1.506,6.112,blockZ+1.886]
 if(bk)bkOutlet(upper)
 else{
  cyl(alloy,[1.436,6.112,blockZ+1.651],.215,.575,'z')
  tor(steel,upper,.21,.039)
 }
 piece('thermostat','Thermostat housing','cooling',bk?'cooling':'thermo','Engine side of the radiator return.',{drawingRows:[bk?4:3]})
 const lower=[-2.933,3.349,blockZ+1.79]
 cyl(alloy,[-2.933,3.349,blockZ+1.521],.298,.758,'z')
 tor(steel,lower,.242,.058)
 // Both intake removal procedures identify a water hose at the throttle.
 // The remote branch points, bends and pipe length below are estimates.
 const bodyZ=blockZ+2.52
 const feed=[1.925,4.258,bodyZ+.473],returnPort=[1.901,3.847,bodyZ-.048]
 const outlet=[1.628,6.112,blockZ+1.676],railEnd=[.403,3.211,bodyZ+.298]
 const returnRoot=[-2.688,3.349,blockZ+1.663]
 const feedRoute=[feed,[1.925,4.258,bodyZ+.816],[1.934,4.909,bodyZ+.972],[1.791,5.754,bodyZ+.882],[1.784,6.249,bodyZ+.433],[1.811,6.167,bodyZ-.181],[1.813,6.112,outlet[2]],outlet]
 const pipeRoute=[returnRoot,[-2.355,3.349,returnRoot[2]],[-2.116,3.287,bodyZ+.242],[-1.875,3.211,railEnd[2]],railEnd]
 const backRoute=[returnPort,[1.901,3.491,returnPort[2]],[1.814,3.286,bodyZ+.168],[1.297,3.211,railEnd[2]],railEnd]
 for(const [key,label,route,start,end,material] of [
  ['tbFeed','Throttle heater hose · head side',feedRoute,'tb','neck',seal],
  ['tbReturn','Throttle heater hose · pipe side',backRoute,'tb','tbBypass',seal],
  ['tbBypass','Throttle heater bypass pipe',pipeRoute,'thermostat','tbReturn',alloy]
 ]){
  const note='Throttle water connection in the intake procedure. Remote junctions and hose runs are provisional.'
  piece(key,label,'cooling','intake',note,{ends:[route[0],route.at(-1)],connects:[start,end]})
  const radius=material===seal?.061:.054
  // Each rubber end sits over a short metal spigot with a spring clip.
  for(let i=0;i<2;i++){
   const [a,b]=i?route.slice(-2).reverse():route
   const l=Math.hypot(...b.map((n,j)=>n-a[j]))
   const at=d=>a.map((n,j)=>n+(b[j]-n)*d/l)
   // Seat the rigid bypass in its end sleeves. A straight Ø10.4 mm
   // spigot otherwise floats inside the Ø10.8 mm pipe at the return.
   // The flare is illustrative, not a measured pipe specification.
   rod(alloy,at(-.022),at(.131),.052,16,material===alloy?.059:.052)
   if(material===seal){
    rod(steel,at(.079),at(.118),.069,20)
    rod(steel,at(.092),[at(.092)[0]+.025,at(.092)[1]+.079,at(.092)[2]+.061],.014,6)
   }
  }
  line(material,route,radius,46,false,16)
 }
 if(bk){bkCooling(piece,z,upper,lower);return bkHVAC(piece)}
 const radX=.318
 D('upperHose','Upper radiator hose',[upper,[1.506,6.112,upper[2]+.375],[1.275,6.208,4.708],[.664,6.159,z-1.487],[radX,6.108,z-1.045],[radX,6.108,z-.616],[radX,6.108,z-.162]],.155,'neck','rad','fan')
 D('lowerHose','Lower radiator hose',[lower,[-2.933,3.349,lower[2]+.361],[-3.275,3.327,4.305],[-3.681,2.868,z-1.408],[-3.815,2.75,z-1.13],[-3.815,2.75,z-.701],[-3.815,2.75,z-.111]],.169,'thermostat','rad')
 return ggBottle({piece})
}
