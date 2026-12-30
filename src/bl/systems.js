import {T,V,belt,S,pi,tau,sin,cos,mix,mat,alloy,chrome,steel,seal,black,plastic,ivory,part,parts,box,cyl,rod,tor,line,ball,grid} from './kit.js'
import {doc} from './bodybook.js'
const ox=mat(0x987357,.66,.443),cast=mat(0x9ca1a5,.61,.44),brass=mat(0xc89955,.64,.36)
const make=(id,name,ref=1835,special=false)=>part(id,name,'Position is approximate. See the workshop manual for the installation drawing Mazda.','base',{doc:doc(ref),...(special?{spare:id.startsWith('fresh')||id==='element'?'intake/stock':true}:{})})
const pipe=(m,p,r,met=alloy)=>{line(m,p,r,22,false,12);for(let j of [0,p.length-1]){let a=p[j],b=p[j?j-1:1];rod(met,a,a.map((q,i)=>mix(q,b[i],.24)),r*1.17,14)}}
const clamp=(p,r,a='y')=>tor(chrome,p,r,.035,a,26)
const bolt=(p,a='y')=>{cyl(steel,p,.107,.103,a,6);cyl(alloy,p,.067,.149,a,6)}
// Workshop 01-13, MZR 2.3 DISI Turbo, am3zzw00012023. Stock parts are independent from the car's intake.
// The inlet sits over the front panel. Leave an open mouth and a side
// outlet. The flexible section turns back to the lower air-cleaner case.
make('fresh1','Front intake duct No. 1',1835,true)
for(const sign of S)box(plastic,[1.505,7.351+.204*sign,5.798],[2.34,.049,.872],.023)
box(plastic,[1.505,7.351,5.384],[2.34,.049+.362,.047],.021)
box(plastic,[.357,7.351,5.798],[.048,.411,.872],.022)
for(let i=0;i<5;i++)box(plastic,[.616+.397*i,7.351,6.19],[.027,.394,.071],.012)
for(const x of [1.085,2.16]){
 box(black,[x,7.023,5.804],[.172,.276,.139],.026)
 cyl(steel,[x,7.581,5.804],.074,.069,'y',10)
}
const duct=(m,run,r,ratio,ribs=[])=>{
 const c=new T.CatmullRomCurve3(run.map(V),false,'catmullrom',.42)
 const section=(t,extra=0)=>u=>{
  const p=c.getPointAt(t),d=c.getTangentAt(t)
  const w=new T.Vector3(-d.z,0,d.x).normalize(),v=new T.Vector3().crossVectors(w,d)
  return p.addScaledVector(w,(r+extra)*cos(tau*u)).addScaledVector(v,(r*ratio+extra)*sin(tau*u)).toArray()
 }
 grid(m,24,36,(u,v)=>section(v)(u))
 for(const t of ribs)for(const s of S)belt(seal,section(t+s*.021),section(t,.027),24,1)
 for(const t of [0,1])belt(m,section(t),section(t,.024),24,1)
}
make('fresh2','Flexible inlet duct No. 2',1835,true)
duct(black,[[2.521,7.351,5.798],[2.855,7.352,5.8],[3.31,7.341,5.681],[3.481,7.331,5.402],[3.515,7.306,5.173]],.32,.622,[.17,.24,.31,.38,.45,.52,.59])
make('fresh3','Airbox duct No. 3',1835,true)
duct(plastic,[[3.501,7.325,5.274],[3.513,7.258,5.112],[3.417,7.04,4.986],[3.389,6.757,4.842],[3.447,6.346,4.818],[3.962,6.232,4.754]],.229,.867,[.033,.915])
make('element','Air filter element',1835,true)
box(black,[4.62,6.584,3.497],[1.652,.152,2.213],.067)
for(let i=0;i<22;i++)box(ivory,[3.892+i*.0693,6.608,3.489],[.058,.132,1.986],.013)
make('breather','Valve cover breather')
pipe(seal,[[1.032,6.826,-.687],[1.464,6.901,-.911],[2.092,7.032,-.765],[2.49,7.046,-.581],[2.715,6.874,-.316],[2.786,6.637,-.133]],.092)
make('tmicStay','Intercooler bracket')
for(let x of [-2.319,1.241]){box(steel,[x,7.118,-.632],[.378,.274,1.638],.076);bolt([x,7.322,-1.341])}
make('chamber','Vacuum chamber')
box(plastic,[-1.673,5.867,3.124],[1.582,.326,.632],.142)
for(let s of S)bolt([-1.668+s*.612,6.043,3.126])
make('vacHose','Vacuum chamber hose')
pipe(seal,[[-1.881,5.541,3.682],[-2.072,5.744,3.721],[-2.148,5.89,3.561],[-2.148,5.89,3.334]],.046)
pipe(seal,[[-2.298,5.844,3.333],[-2.421,5.927,3.499],[-2.663,5.841,3.568],[-2.663,5.443,3.547]],.046)
make('vAct','Swirl flap actuator')
cyl(steel,[1.018,5.194,3.414],.313,.456,'x');cyl(black,[1.232,5.194,3.414],.291,.117,'x')
rod(chrome,[.839,5.194,3.414],[.033,5.256,3.575],.048)
rod(steel,[.042,5.274,3.575],[-2.671,4.573,3.898],.034)
// am3zzw00012147. The valve sits between two separate hose runs.
make('checkV','Purge check valve',2066)
cyl(black,[1.211,6.367,3.757],.135,.222)
cyl(ivory,[1.211,6.329,3.757],.164,.067)
cyl(black,[1.211,6.367,3.757],.064,.41)
for(let y of [6.243,6.491])tor(steel,[1.211,y,3.757],.072,.011,'y',20)
make('evapHose2','EVAP hose No. 2 · purge solenoid to check valve',2066)
pipe(seal,[[1.211,6.502,3.757],[1.211,6.614,3.757],[1.388,6.757,3.716],[1.624,6.753,3.495],[1.786,6.724,3.109],[1.818,6.661,2.821],[1.839,6.594,2.497],[1.815,6.754,2.303]],.059)
make('evapHose3','EVAP hose No. 3 · check valve to intake',2066)
pipe(seal,[[1.211,6.232,3.757],[1.211,6.064,3.757],[1.071,5.936,3.661],[.842,5.814,3.598],[.592,5.741,3.544]],.059)
make('vacSwirl','Swirl actuator line')
pipe(seal,[[-1.663,5.637,3.81],[-1.521,5.766,4.035],[-1.095,5.854,4.193],[.379,5.735,4.196],[1.267,5.671,4.074],[1.419,5.435,3.611],[1.239,5.2,3.51]],.057)
make('pcv','Crankcase ventilation valve · PCV',2066)
cyl(plastic,[-1.157,4.257,2.675],.118,.412)
cyl(plastic,[-1.157,4.416,2.741],.094,.307,'z')
tor(seal,[-1.157,4.416,2.843],.098,.015)
pipe(seal,[[-1.157,4.416,2.848],[-1.183,4.412,2.916],[-1.166,4.313,2.964],[-1.127,4.196,3.115]],.081)
make('wgHose','Boost control vacuum hose')
pipe(seal,[[.252,4.191,-3.061],[.597,4.362,-3.256],[.815,4.829,-3.273],[.893,5.267,-3.204],[.728,5.32,-3.117]],.052)
make('wgReturn','Wastegate solenoid return to inlet duct')
pipe(seal,[[.722,5.319,-2.875],[.911,5.335,-2.841],[1.163,5.546,-2.759],[1.382,5.556,-2.617],[1.361,5.281,-2.463]],.052)
make('oilReturn','Turbo oil return')
pipe(ox,[[-.612,4.436,-2.451],[-.537,4.029,-2.046],[-.463,3.874,-1.437],[-.536,3.378,-1.011],[-.604,3.136,-.93],[-.642,2.904,-.762]],.137)
make('oilFeed','Turbo oil feed')
pipe(steel,[[-.575,5.314,-2.467],[-.639,5.695,-2.456],[-1.246,5.768,-2.588],[-2.024,5.52,-2.475],[-2.768,5.159,-2.268],[-2.826,4.326,-1.867],[-2.484,3.812,-1.257],[-2.484,3.812,-.783]],.046,brass)
// The feed must terminate on the block, not in the turbo support.
part('block')
cyl(cast,[-2.484,3.812,-.801],.125,.376,'z',22)
cyl(brass,[-2.484,3.812,-.946],.098,.124,'z',6)
make('waterFeed','Turbo coolant supply')
make('waterBack','Turbo coolant return')
make('turboStay','Turbo support bracket')
for(let s of S)rod(steel,[-1.076,4.473,-2.398],[-1.352+.462*s,3.366,-.82],.103)
make('waterBolt','Coolant pipe bracket bolt')
bolt([.734,4.548,-1.832],'z')
// MZR 2.3 DISI turbo exhaust, sections 01-15 / 01-16, two three-way converters.
function exhaust(id,name){make(id,name,2000,true)}
exhaust('preCat','Warm-up catalyst · WU-TWC')
pipe(ox,[[-1.778,4.861,-2.531],[-2.032,4.548,-3.026],[-1.533,3.509,-3.769],[-.61,2.467,-4.632]],.327)
rod(cast,[-1.933,4.246,-3.271],[-.895,2.862,-4.349],.632,27,.549)
exhaust('mainCat','Main catalyst · TWC')
pipe(ox,[[-.617,2.479,-4.646],[-.169,2.143,-5.177],[0,2.017,-5.738],[0,2.032,-7.83]],.289)
cyl(steel,[0,2.043,-6.522],.51,1.476,'z',31)
for(let s of S)cyl(cast,[0,2.046,-6.52+s*.851],s>0?.31:.495,.259,'z',28,s>0?.495:.31)
exhaust('gasketA','Seal ring at WU-TWC');tor(brass,[-.61,2.466,-4.628],.364,.061,[.64,.68,0])
exhaust('gasketB','Seal ring at TWC');tor(brass,[0,2.034,-7.831],.364,.067)
make('underTie','Tunnel brace',2000);box(steel,[0,1.562,-16.732],[3.637,.138,.458],.061)
for(let s of S){
 bolt([1.608*s,1.469,-16.74])
 box(steel,[s*1.608,1.78,-16.732],[.393,.369,.455],.078)
 cyl(alloy,[s*1.608,1.758,-16.74],.099,.489,'y',14)
}
exhaust('catShield','Shield WU-TWC');box(alloy,[-1.874,4.294,-3.89],[1.34,.152,1.689],.074,[-.68,.074,.487])
exhaust('catStay','Bracket WU-TWC');rod(steel,[-1.352,3.461,-3.913],[-2.281,3.477,-1.01],.11)
exhaust('outerShield','Exhaust heat shield');// Formed upper edge below the four HVAC ports on the firewall.
box(steel,[-.537,4.211,-4.588],[4.049,1.957,.112],.053)
box(steel,[-.611,5.365,-4.588],[1.93,.43,.111],.046)
box(steel,[-.611,5.57,-4.568],[1.876,.075,.164],.032)
make('manLower','Lower manifold shield',2000);box(steel,[-1.272,4.579,-1.59],[2.694,.129,1.183],.063)
make('manSeal','Manifold gasket',2000);box(ox,[-1.054,5.308,-.77],[4.438,.887,.08],.04)
make('manUpper','Upper manifold shield',2000);box(cast,[-1.057,5.797,-1.276],[3.881,.14,1.07],.066,[.289,0,0])
// Cooling, lubrication, fuel.
make('coolPump','Water pump',1740)
cyl(cast,[-3.402,4.236,2.195],.451,.741,'x')
make('thermo','Thermostat',1740)
make('oilHX','Oil cooler',1655)
cyl(alloy,[-1.751,3.528,2.729],.443,.449)
for(let i=0;i<4;i++)clamp([-1.751,3.382+i*.096,2.729],.437)
make('oilP','Oil pressure switch',1655);cyl(brass,[-1.275,3.21,2.692],.139,.419,'x',6)
make('oilF','Oil filter',1655);cyl(plastic,[-1.749,2.734,2.729],.426,1.146,'y',30);clamp([-1.749,3.186,2.729],.429)
make('oilS','Oil pickup screen',1655)
pipe(cast,[[-2.884,3.005,.788],[-1.662,2.57,.931],[-.697,2.296,.646]],.116);cyl(steel,[-.695,2.194,.647],.433,.213)
make('oilPump','Oil pump',1655);box(cast,[-2.872,3.101,.844],[.697,.84,1.011],.19);cyl(steel,[-3.271,3.12,.844],.349,.124,'x',18)
make('fuelQuick','Quick connector',1935);cyl(black,[1.961,6.784,-1.746],.16,.472,'z');clamp([1.961,6.784,-1.713],.155,'z')
make('fuelR','Fuel pump resistor',1935);box(cast,[6.011,4.706,5.701],[.845,1.096,.33],.07)
for(let i=0;i<5;i++)box(steel,[5.734+i*.134,4.702,5.893],[.043,.956,.095])
make('fuelCouple','Pump connector',1935);cyl(black,[-3.56,4.661,-21.027],.139,.426,'x')
// 01-14, am3zzw00012070 #3, #4 and #6. The valve is integral
// to the tank. Only the joint hose reaches the outer filler neck.
make('refuel','Non-return valve inside fuel tank',1935)
cyl(cast,[5.441,3.55,-20.77],.221,.231,'x')
tor(steel,[5.33,3.55,-20.77],.184,.018,'x')
const band=(x,y,z,r,w)=>{
 const ring=(dx,dr)=>u=>[x+dx,y+(r+dr)*sin(tau*u),z+(r+dr)*cos(tau*u)]
 belt(steel,ring(-w/2,.014),ring(w/2,.014),32,1)
 for(const s of S)belt(steel,ring(s*w/2,.014),ring(s*w/2,-.005),32,1)
 box(alloy,[x,y+r,z],[w,.063,.081],.017)
 cyl(steel,[x,y+r+.029,z],.034,.083,'z',6)
}
make('ventFuel','Tank breather hose',1935)
// 07306 and 07307. Short rubber coupling between the tank and the
// integral metal breather pipe, separate from the filler joint.
line(seal,[[3.43,4.37,-20.48],[3.806,4.37,-20.48],[4.439,4.421,-20.485],[5.261,4.37,-20.48],[5.85,4.37,-20.48]],.097,32,false,24)
const cuff=(x,y,z,outer,inner,sign)=>{
 const ring=(r,dx)=>t=>[x+sign*dx,y+r*cos(t*tau),z+r*sin(t*tau)]
 belt(seal,ring(outer,0),ring(inner,0),32,1)
 belt(seal,ring(inner,0),ring(inner,.041),32,1)
}
for(const x of [3.43,5.85])cuff(x,4.37,-20.48,.097,.068,x===3.43?1:-1)
band(3.529,4.37,-20.48,.097,.078)
band(5.751,4.37,-20.48,.097,.078)
make('joinFuel','Fuel filler joint hose',1935)
line(seal,[[5.676,3.55,-20.77],[5.892,3.55,-20.77],[6.174,3.55,-20.77]],.232,10,false,32)
for(const x of [5.676,6.174])cuff(x,3.55,-20.77,.232,.194,x===5.676?1:-1)
for(const x of [5.776,6.062])band(x,3.55,-20.77,.232,.095)
