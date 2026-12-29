// HVAC location index, US Mazdaspeed6 L3 with TC, drawing 593118482.
// The evaporator and heater are represented by their firewall interfaces.
// Bends, clip locations and the internal engine passages remain unmeasured.
import {T,V,S,box,cyl,line,rod,tor,mat,alloy,steel,black,seal} from '../bl/kit.js'
import {ggCoolant} from './gg-coolant.js'
const pipe=mat(0xb4b6b6,.67,.34),cap=mat(0x8cb3b4,.06,.44)
export function ggHVAC({piece}){
 const node=(k,label,n,note)=>piece(k,label,'hvac','hvac',note,{drawingRows:[n]})
 function run(k,label,from,to,pts,r,hard=false){
  const n=hard?8:7
  piece(k,label,'hvac','hvac',
   'Estimated path in the engine bay. Junctions and clearances require confirmation.',{
    drawingRows:[n],connects:[from,to],ends:[pts[0],pts.at(-1)]
   })
  line(hard?pipe:seal,pts,r,pts.length*9,false,14)
  const c=new T.CatmullRomCurve3(pts.map(V),false,'catmullrom',.43),l=c.getLength()
  for(const t of [0,1]){
   const p=d=>c.getPointAt(t+(t?-d:d)/l).toArray()
   rod(hard?steel:alloy,p(.012),p(.151),r*1.083,18)
   rod(hard?alloy:steel,p(.092),p(.136),r*1.217,hard?6:18)
  }
  return c
 }
 ggCoolant({piece})
 node('acCompressor','A/C compressor and clutch',5,'Clutch aligned to the front accessory pulley.')
 cyl(alloy,[-3.374,4.331,2.922],.389,.602,'x',32)
 for(let j=0;j<4;j++)cyl(steel,[-3.586+j*.133,4.331,2.922],.406,.034,'x',32)
 box(steel,[-3.397,4.387,3.319],[.452,.396,.183],.05)
 node('condenser','A/C condenser and receiver',6,'The condenser sits ahead of the radiator.')
 box(steel,[0,4.424,7.932],[8.194,3.814,.228],.059)
 for(let j=0;j<51;j++)box(alloy,[0,2.621+.072*j,8.063],[8.1,.018,.043])
 for(const s of S){
  cyl(alloy,[s*4.155,4.431,7.935],.116,3.941)
  for(const y of [3.264,5.582])box(steel,[s*4.325,y,7.956],[.283,.227,.155],.058)
 }
 cyl(steel,[-3.822,4.627,8.256],.132,2.637)
 for(const y of [3.661,5.613]){
  cyl(alloy,[-3.822,y,8.256],.15,.108)
  box(steel,[-3.822,y,8.107],[.186,.104,.209],.027)
 }
 for(const y of [3.419,5.801]){
  line(pipe,[[-3.822,y,8.23],[-3.982,y,8.23],[-4.133,y,8.157],[-4.155,y,8.011]],.039,22)
  cyl(alloy,[-4.155,y,8.053],.063,.076,'z',6)
 }
 node('acPorts','Evaporator line connections',3,'Connection block at the bulkhead. The cabin unit is outside this section.')
 box(alloy,[-3.613,6.469,-3.576],[.701,.432,.289],.053)
 for(const s of S)cyl(steel,[-3.613+s*.169,6.477,-3.392],.133,.192,'z',20)
 node('heaterPorts','Heater matrix connections',3,'Hose stubs at the bulkhead. Heater core and air ducts remain outside the section.')
 box(black,[-2.252,6.216,-3.626],[.782,.397,.22],.094)
 for(const s of S){
  cyl(alloy,[-2.252+s*.178,6.216,-3.48],.089,.388,'z',20)
  tor(seal,[-2.252+s*.178,6.216,-3.511],.123,.029,'z')
 }
 run('heaterFeed','Heater hose · head side','heaterPorts','head',[
  [-2.429,6.216,-3.366],[-2.429,6.216,-3.046],[-2.66,6.341,-2.522],[-3.164,6.359,-1.721],[-3.302,6.231,-1.044],[-3.272,6.194,-.477]
 ],.087)
 run('heaterReturn','Heater hose · engine return side','heaterPorts','block',[
  [-2.074,6.216,-3.366],[-2.074,6.216,-3.081],[-2.178,6.464,-2.546],[-2.813,6.753,-2.062],[-2.818,6.737,-1.657],[-2.868,5.779,-1.431],[-3.009,5.216,-.694],[-3.009,5.152,-.21]
 ],.087)
 const suction=run('acLow','A/C suction line and insulated hose','acPorts','acCompressor',[
  [-3.782,6.477,-3.361],[-3.782,6.477,-2.952],[-3.802,7.246,-2.003],[-3.939,7.797,-1.361],[-4.137,7.837,-.678],[-4.59,7.891,.463],[-5.378,7.83,1.624],[-5.878,7.416,2.475],[-5.92,7.308,3.251],[-5.73,7.231,4.239],[-5.191,6.894,4.996],[-4.084,5.863,5.205],[-3.471,4.689,3.94],[-3.428,4.477,3.37]
 ],.085,true)
 line(seal,Array.from({length:42},(_,i)=>suction.getPointAt(.212+i*.012).toArray()),.109,96,false,15)
 for(const t of [.211,.704]){
  const at=d=>suction.getPointAt(t+d).toArray()
  rod(pipe,at(-.016),at(.017),.122,20)
  for(const d of [-.011,.011])rod(steel,at(d),at(d+.002),.127,20)
 }
 const [x,y,z]=suction.getPointAt(.21).toArray()
 cyl(steel,[x,y+.101,z],.057,.199)
 cyl(cap,[x,y+.212,z],.091,.109,'y',10)
 run('acHigh','A/C discharge line to condenser','acCompressor','condenser',[
  [-3.273,4.295,3.351],[-3.273,4.295,3.746],[-3.656,4.296,4.471],[-4.089,4.443,5.694],[-4.842,4.395,6.217],[-5.479,4.119,6.298],[-5.863,4.106,6.802],[-5.889,4.091,7.731],[-5.631,4.098,8.325],[-4.466,4.097,8.374],[-4.137,4.161,8.021]
 ],.061,true)
 const liquid=run('acLiquid','A/C liquid line to evaporator','condenser','acPorts',[
  [-4.155,5.077,8.022],[-4.345,5.126,8.381],[-5.558,5.125,8.313],[-5.86,5.17,7.733],[-5.883,5.153,6.704],[-5.399,5.148,6.119],[-4.734,5.17,5.487],[-4.433,5.317,4.148],[-4.401,6.222,3.754],[-4.413,7.364,3.143],[-4.067,7.752,2.739],[-4.093,7.726,1.911],[-3.882,7.62,.521],[-3.718,7.584,-.638],[-3.516,7.366,-1.506],[-3.444,6.477,-2.832],[-3.444,6.477,-3.35]
 ],.045,true)
 const valve=liquid.getPointAt(.283).toArray()
 const up=d=>[valve[0],valve[1]+d,valve[2]]
 rod(pipe,valve,up(.186),.044)
 rod(steel,up(.095),up(.136),.066,6)
 rod(cap,up(.135),up(.226),.068,10)
}
