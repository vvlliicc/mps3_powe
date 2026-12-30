// 2006 Mazdaspeed6 L3 with TC. Oil cooler 328236511 and 328239727,
// transfer cooler E6U316ZWC007 and EGR valve D6U116ZWC003.
// Drawing item numbers for hoses describe attachment points. Hose runs,
// branch junctions and clamp angles are estimates. No flow is inferred.
import {T,V,S,tau,cos,sin,grid,box,cyl,line,rod,tor,mat,alloy,steel,black,seal,plastic} from '../bl/kit.js'
const pipe=mat(0xb4b6b6,.67,.34),cast=mat(0x8d908d,.52,.49),paper=mat(0xb49c61,.08,.7)

function branch(piece,key,name,section,from,to,pts,note,hard=false){
 piece(key,name,'cooling',section,note,{
  connects:[from,to],ends:[pts[0],pts.at(-1)],
  ...(section==='transfer'?{}:{drawingRows:[1]})
 })
 line(hard?pipe:seal,pts,hard?.051:.065,pts.length*10,false,18)
 const c=new T.CatmullRomCurve3(pts.map(V),false,'catmullrom',.43),length=c.getLength()
 for(const t of [0,1]){
  const at=d=>c.getPointAt(t+(t?-d:d)/length).toArray()
  rod(alloy,at(0),at(.11),hard?.067:.069,hard?6:16)
  rod(steel,at(.098),at(.14),hard?.059:.076,20)
  if(!hard){
   const [x,y,z]=at(.112)
   rod(steel,[x,y,z],[x+.057,y+.067,z+.041],.014,8)
  }
 }
}
function transfer(piece){
 piece('transferCooler','Transfer oil cooler','drive','transfer','',{drawingRows:[3]})
 cyl(steel,[.717,4.219,-.872],.098,.031,'y',24)
 cyl(alloy,[.717,4.255,-.872],.072,.063,'y',6)
 tor(seal,[.717,3.887,-.872],.275,.014,'y')
 const note='One of two hoses in the transfer cooler removal drawing, item 1. Bend radii and end orientation are estimated.'
 branch(piece,'transferTurbo','Transfer cooler hose · turbo side','transfer','snail','transferCooler',[
  [-.364,5.01,-1.955],[-.364,4.97,-2.174],[-.342,4.743,-2.26],[-.308,4.261,-2.264],[-.164,4.132,-2.096],[.227,4.028,-1.939],[.479,4.193,-1.59],[.576,4.237,-1.309],[.653,4.125,-1.108]
 ],note)
 branch(piece,'transferWater','Transfer cooler hose · water pipe side','transfer','transferCooler','transferPipe',[
  [.843,4.166,-.743],[.843,4.366,-.743],[.656,4.502,-.608],[.081,4.478,-.554],[-.481,4.463,-.596],[-.812,4.463,-.596]
 ],note)
 branch(piece,'transferPipe','Transfer cooler water pipe','transfer','transferWater','block',[
  [-.812,4.463,-.596],[-1.172,4.463,-.596],[-1.797,4.572,-.592],[-2.255,4.586,-.552],[-2.502,4.586,-.408],[-2.502,4.586,-.261]
 ],'Water pipe and provisional engine-side union. The precise junction is unresolved.',true)
}
function lubrication(piece){
 const x=-1.826,z=3.105
 const at=(y,r=0,a=0)=>[x+r*cos(a),y,z+r*sin(a)]
 piece('oilFilter','Oil filter, adapter and drain plug','engine','oilFilter',
  'Cartridge, ribbed cover and two O-rings. The replacement procedure calls for a 14-sided 74 mm cup tool. Dimensions of the fitted cover are approximate.',{drawingRows:[2]})
 box(cast,[x,3.122,2.646],[.762,.158,.899],.071)
 box(steel,[x,3.179,2.394],[.942,.258,.119],.048)
 for(const s of S){
  cyl(alloy,[x+s*.383,3.181,2.502],.079,.243,'z')
  cyl(steel,[x+s*.383,3.181,2.636],.056,.071,'z',6)
 }
 // Hollow shells leave the cartridge bore open between the end faces.
 const sleeve=(material,lo,hi,outer,inner,n=48)=>{
  for(const r of [outer,inner])grid(material,n,1,(u,v)=>at(lo+v*(hi-lo),r,tau*u))
  for(const y of [lo,hi])grid(material,n,1,(u,v)=>at(y,inner+(outer-inner)*v,tau*u))
 }
 sleeve(cast,2.95,3.207,.392,.286)
 cyl(cast,at(3.031),.3,.091,'y',48)
 // Pleated filter inside the adapter and the removable lower cup.
 grid(paper,84,1,(u,v)=>at(2.416+v*.541,Math.round(u*84)%2?.261:.196,tau*u))
 for(const y of [2.416,2.958])cyl(black,at(y),.261,.038,'y',42)
 sleeve(cast,2.492,2.95,.359,.286)
 tor(seal,at(2.497),.353,.017,'y',48)
 sleeve(black,2.35,2.492,.387,.285)
 cyl(black,at(2.375),.297,.044,'y',48)
 cyl(plastic,at(2.261),.369,.201,'y',14)
 for(let i=0;i<14;i++)rod(black,at(2.155,.093,tau*i/14),at(2.155,.351,tau*i/14),.017,8)
 tor(seal,at(2.147),.105,.017,'y',32)
 cyl(steel,at(2.128),.094,.067,'y',6)
 cyl(black,at(2.089),.038,.015,'y',6)
 piece('oilCooler','Engine oil cooler','cooling','oilCooler',
  'Water-cooled stack on the oil filter adapter. Separate from the AWD transfer cooler.',{drawingRows:[2]})
 tor(seal,at(3.218),.279,.017,'y',40)
 // The workshop view shows a folded rectangular exchanger and round seal.
 for(let i=0;i<6;i++)box(i%2?cast:alloy,at(3.23+i*.048),[.602,.048,.568],.022)
 for(const s of S)rod(pipe,[x+s*.23,3.406,z+.043*s],[x+s*.34,3.41,z+.043*s],.065,18)
 cyl(steel,at(3.505),.095,.034)
 cyl(alloy,at(3.545),.074,.063,'y',6)
 branch(piece,'oilThermo','Engine oil cooler hose · thermostat','oilCooler','oilCooler','thermostat',[
  [-2.113,3.457,3.087],[-2.326,3.564,3.087],[-2.537,3.595,3.021],[-2.66,3.601,2.831],[-2.795,3.524,2.688]
 ],'Hose 1 at the engine oil cooler. The housing connection follows the parts catalogue. Clamp location is illustrative.')
 branch(piece,'oilWater','Engine oil cooler hose · pipe','oilCooler','oilCooler','tbBypass',[
  [-1.555,3.329,3.166],[-1.312,3.329,3.166],[-1.086,3.279,3.304],[-.987,3.211,3.568],[-.987,3.211,3.879]
 ],'Second water hose at the engine oil cooler. The common water pipe junction requires confirmation.')
}
function egr(piece){
 // Exhaust side of the cylinder head at the gearbox end.
 const x=1.932,z=-.477
 piece('egr','Exhaust gas recirculation valve','engine','egr',
  'Valve, mounting plate, gasket and electrical actuator. Gas passages and inlet union are provisional.',{drawingRows:[2]})
 box(seal,[1.6575,6.255,-.384],[.020,.383,.357],.023)
 box(cast,[1.7325,6.255,-.384],[.130,.393,.373],.032)
 box(alloy,[1.847,6.228,z],[.381,.236,.327],.068)
 for(const s of S){
  cyl(steel,[1.748,6.255+s*.137,-.32],.048,.232,'x',16)
  cyl(alloy,[1.87,6.255+s*.137,-.32],.064,.056,'x',6)
 }
 cyl(cast,[x,6.312,z],.183,.287,'y',32)
 cyl(steel,[x,6.437,z],.213,.046,'y',32)
 cyl(black,[x,6.554,z],.187,.211,'y',32)
 cyl(plastic,[x,6.669,z],.167,.031,'y',32)
 for(const s of S)cyl(alloy,[x+s*.139,6.482,z-.129],.034,.071,'y',6)
 // Valve-side terminal carrier mates with the six crimp sockets.
 box(black,[2.093,6.562,z],[.197,.142,.212],.028)
 box(black,[2.158,6.569,-.354],[.078,.141,.154],.022)
 box(plastic,[2.292,6.578,-.301],[.197,.168,.06],.013)
 for(const dx of [-.049,0,.049])for(const s of S)
  box(alloy,[2.292+dx,6.578+s*.026,-.383],[.013,.011,.135],.002)
 branch(piece,'egrWater','Turbocharger to EGR coolant hose','egr','snail','egr',[
  [-.364,5.014,-1.291],[-.364,4.954,-1.038],[-.259,4.812,-.746],[.107,4.832,-.542],[.739,4.881,-.543],[1.147,5.047,-.77],[1.326,5.581,-.966],[1.409,5.909,-.944],[1.625,6.124,-.855],[1.862,6.202,-.832],[1.931,6.228,-.609]
 ],'Coolant hose 1 in the valve removal figure. The turbocharger end follows the parts catalogue. Confirm heat shielding and clip positions.')
}
export function ggCoolant({piece}){
 transfer(piece)
 lubrication(piece)
 egr(piece)
}
