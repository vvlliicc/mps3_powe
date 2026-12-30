// Service drawings 04–07. Positions follow the LHD layout. Tube centrelines,
// hard points, free lengths and the number of illustrated threads are estimates.
import {S,pi,tau,sin,cos,V,part,parts,box,ball,rod,cyl,line,tor,grid,mat,alloy,steel,black,rubber,ivory,chrome,seal,plastic} from './kit.js'
import {item} from './esi-item.js'
const engine=(id,name,desc,ref)=>item(id,name,desc,'base',ref)
const frame=(id,name,desc,ref)=>item(id,name,desc,'chassis',ref)
const cabin=(id,name,desc,ref)=>item(id,name,desc,'cabin',ref)
const gum=mat(0x36373a,.04,.74),zinc=mat(0xbeb49a,.63,.45),lining=mat(0x15171a,.05,.63)
function fastener(p,a='y',r=.075){
 cyl(steel,p,1.39*r,.034,a)
 cyl(alloy,p,r,.101,a,6)
}
function boot(p,q,r){
 const at=t=>V(p).lerp(V(q),t).toArray()
 rod(steel,p,q,r,22)
 for(const f of [.05,.89])rod(alloy,at(f),at(f+.07),r*1.096,22)
}
// A pair of sockets on the actual plenum and booster. The check valve
// housing belongs to the hose. A single curve passes through both collars.
const intake=[.891,4.552,3.932],servo=[3.72,7.128,-3.897]
part('inlet')
rod(alloy,[.891,4.516,3.895],[.891,4.668,4.131],.095,24)
part('bmc')
cyl(seal,[3.72,7.128,-3.777],.145,.201,'z')
engine('servoVac','Brake booster vacuum hose','Intake plenum to brake booster with a one-way valve. Approximate run, clamp positions and valve housing.',['am3zzw00010298:1','am3zzw00008587:1'])
line(rubber,[intake,[.891,4.68,4.152],[.88,4.884,4.449],[.982,5.139,4.631],[1.765,5.176,4.791],[2.61,5.183,4.943],[3.125,5.183,4.943],[3.443,5.156,4.559],[3.603,5.206,3.884],[3.602,5.222,3.36],[3.584,5.342,2.803],[3.606,5.474,2.303],[3.571,5.548,1.714],[3.542,5.535,.673],[3.489,5.591,.238],[3.491,5.602,.083],[3.506,5.602,.015],[3.511,5.589,-.089],[3.534,5.574,-.412],[3.585,5.574,-.663],[3.839,5.582,-1.037],[3.942,5.582,-1.726],[3.804,5.582,-2.281],[3.412,5.54,-2.51],[3.211,5.261,-2.827],[3.596,5.355,-2.85],[3.857,5.61,-2.85],[3.857,6.31,-2.85],[3.857,7.23,-2.85],[3.81,7.264,-3.141],[3.725,7.14,-3.432],[3.72,7.128,-3.566],servo],.061,208,false,14)
boot([.891,4.601,4.02],[.891,4.693,4.177],.089)
const a=[3.719,7.128,-3.69],b=[3.729,7.142,-3.418]
const interp=t=>V(a).lerp(V(b),t).toArray()
rod(black,a,b,.106,24)
rod(gum,interp(.3),interp(.7),.151,32)
rod(steel,interp(.63),interp(.68),.159,32)
engine('brakeFluid','Brake fluid · reservoir volume','A volume in the shared reservoir, not a spare part. This illustration gives no fill level, fluid grade or bleeding instructions.','am3zzw00010298:2')
box(mat(0xd79635,.04,.31,{transparent:true,opacity:.75}),[2.528,7.248,-2.833],[1.337,.362,1.072],.155)
parts.brakeFluid.consumable=true

// Estimated pedal linkage and studs through the LHD bulkhead.
part('bmc')
cyl(black,[3.212,6.331,-4.779],.38,.716,'z')
for(const z of [-4.542,-4.69,-4.838,-4.986])tor(gum,[3.212,6.331,z],.388,.052)
rod(steel,[3.212,6.331,-4.995],[3.911,4.89,-6.31],.073,20)
for(const s of S)rod(zinc,[3.818+.126*s,5.071,-6.145],[3.911+.126*s,4.89,-6.39],.065,16)
cabin('servoPin','Booster pushrod joint pin','Pin through the brake pedal and booster clevis. Clevis angle and retaining clip are illustrative.','am3zzw00008587:2')
cyl(alloy,[3.911,4.89,-6.39],.054,.449,'x')
cyl(steel,[3.704,4.89,-6.39],.091,.04,'x')
tor(zinc,[4.093,4.89,-6.39],.064,.012,'x')
engine('servoGasket','Brake booster mounting gasket','Gasket between the power brake unit and the mounting face. LHD illustration.','am3zzw00008587:5')
for(const z of [-4.447,-4.831,-5.082]){
 tor(gum,[3.212,6.331,z],.459,.051)
 for(const s of S)for(const t of S)box(gum,[3.212+s*.353,6.331+t*.353,z],[.234,.234,.054],.027)
}
cabin('servoNuts','Brake booster mounting nuts','Four stud ends and nuts shown on the pedal side of the panel. Pitch and seating depth unverified.','am3zzw00008587:3')
for(const s of S)for(const t of S){
 const x=3.212+s*.353,y=6.331+t*.353,z=-5.476-.066*t
 cyl(steel,[x,y,(z-4.265)/2],.037,Math.abs(z+4.265)+.11,'z')
 fastener([x,y,z],'z',.071)
}
// A common lever, adjuster and equalizer feed both rear actuators.
const parking=n=>'am3zzw00005759:'+n
cabin('parkLever','Parking brake lever','LHD lever, pivot, release button and ratchet on the driver side of the tunnel. Shown lowered.','am3zzw00005759:4')
box(steel,[.701,4.19,-12.679],[.574,.079,1.142],.039)
for(const s of S)box(steel,[.7+s*.146,4.453,-12.77],[.062,.52,.512],.03)
cyl(zinc,[.701,4.662,-12.693],.08,.461,'x')
cyl(steel,[.701,4.662,-12.693],.227,.196,'x')
rod(steel,[.701,4.662,-12.693],[.701,5.047,-11.785],.103,20,.122)
rod(lining,[.701,4.937,-12.039],[.701,5.246,-10.876],.165,32,.133)
rod(black,[.701,4.954,-11.981],[.701,4.985,-11.86],.172,28)
rod(chrome,[.701,5.237,-10.91],[.701,5.272,-10.774],.074,24)
ball(alloy,[.701,5.275,-10.767],[.072,.072,.056])
box(black,[.876,4.376,-12.149],[.155,.299,.225],.032)
cabin('parkPlug','Parking brake switch connector','Connector on the lever switch. The rest of this warning circuit is untraced.',parking(1))
box(ivory,[.876,4.356,-11.969],[.148,.141,.205],.014)
box(steel,[.876,4.429,-11.97],[.077,.027,.102],.009)
cyl(zinc,[.876,4.353,-11.867],.035,.071,'z')
cabin('parkBolt','Parking brake lever fixing bolts','Three fasteners at the LHD lever base.',parking(3))
cyl(steel,[.701,4.084,-12.263],.044,.356)
fastener([.701,4.251,-12.263])
for(const s of S){
 cyl(steel,[.701+.205*s,4.084,-13.053],.044,.356)
 fastener([.701+.205*s,4.251,-13.053])
}
cabin('parkAdjust','Parking brake cable adjusting nut','Nut and threaded end at the lever. No adjustment value is implied.',parking(2))
cyl(zinc,[.701,4.48,-12.709],.042,.657,'z')
fastener([.701,4.48,-12.538],'z',.073)
for(let i=0;i<10;i++)tor(steel,[.701,4.48,-12.41-i*.011],.042,.004,'z',16,5)
frame('parkCable','Parking brake cable assembly','One equalizer and two sheathed branches to the rear caliper levers. The route is reconstructed. Clip spacing, articulation and travel remain unverified.',[parking(6),'am3zzw00007512:1','am3uuw00003135:1'])
line(steel,[[.701,4.48,-12.983],[.633,4.325,-13.219],[.25,4.054,-13.84],[0,3.614,-14.285]],.027,22,false,10)
box(alloy,[0,3.614,-14.285],[.79,.129,.136],.031)
for(const s of S){
 const end=[7.446*s,3.186+.271*cos(.4785)+1.136*sin(.4785),-26.4+.271*sin(.4785)-1.136*cos(.4785)]
 const bend=[6.964*s,4.147,-27.632]
 const start=[.313*s,3.614,-14.285]
 const pts=[start,[.318*s,3.488,-14.741],[.379*s,3.314,-15.514],[.402*s,3.263,-17.643],[.405*s,3.248,-19.023],[.419*s,3.233,-20.679],[.429*s,3.25,-22.253],[.484*s,3.267,-23.501],[.945*s,3.309,-24.006],[2.249*s,3.743,-24.749],[3.549*s,4.276,-25.206],[4.214*s,4.323,-26.398],[4.379*s,4.022,-27.533],[4.652*s,3.538,-28.227],[5.538*s,3.382,-28.362],[6.226*s,3.354,-28.356],[6.512*s,3.858,-28.144],bend,end]
 line(lining,pts,.041,112,false,12)
 cyl(steel,start,.058,.181,'z')
 boot([.318*s,3.514,-14.689],[.332*s,3.431,-14.918],.067)
 for(const [j,d] of [[3,.16],[6,.14],[9,.117],[14,.12]]){
  const a=V(pts[j]),dir=V(pts[j+1]).sub(V(pts[j-1])).normalize()
  rod(gum,a.clone().addScaledVector(dir,-d).toArray(),a.clone().addScaledVector(dir,d).toArray(),.062,18)
  rod(alloy,a.clone().addScaledVector(dir,-.037).toArray(),a.clone().addScaledVector(dir,.037).toArray(),.071,18)
 }
 boot(bend,V(bend).lerp(V(end),.22).toArray(),.073)
 cyl(zinc,end,.065,.106,'x',24)
 // Body stay above the cable union, with clearance below it for the hose.
 box(steel,[6.18*s,3.574,-28.376],[.362,.053,.185],.015)
 box(steel,[6.295*s,3.476,-28.373],[.171,.18,.125],.021)
 box(steel,[6.293*s,3.379,-28.349],[.191,.128,.294],.027)
}
frame('parkNuts','Rear parking cable retaining nuts','Cable stay fasteners ahead of the rear caliper actuators.',parking(5))
for(const s of S){
 cyl(steel,[6.293*s,3.436,-28.385],.036,.235)
 fastener([6.293*s,3.526,-28.385],'y',.063)
}

engine('dscBracket','DSC hydraulic unit bracket','Rubber-isolated cradle below the LHD hydraulic control unit.','am3zzw00007239:5')
box(steel,[5.541,5.777,-3.256],[1.045,.066,.789],.028)
for(const s of S){
 box(steel,[5.541+.471*s,5.916,-3.301],[.079,.288,.492],.035)
 cyl(gum,[5.541+.363*s,5.75,-3.398],.115,.132)
}
// Bracket-to-unit fixings differ from the transverse body fastener.
for(const [x,z] of [[5.178,-3.398],[5.904,-3.398],[5.53,-3.032]]){
 cyl(steel,[x,5.825,z],.039,.373)
 fastener([x,5.687,z],'y',.068)
}
box(steel,[5.9,5.878,-3.752],[.233,.334,.341],.046)
cyl(gum,[5.9,5.925,-3.916],.116,.092,'z')
engine('dscBolt','DSC bracket mounting bolt','Lateral bolt at the bracket ear. The three bracket-to-unit fasteners belong to the bracket group.','am3zzw00007239:3')
cyl(steel,[5.9,5.925,-3.874],.046,.337,'z')
fastener([5.9,5.925,-3.997],'z',.075)
cabin('dscOff','DSC OFF switch','LHD driver switch bank. Button placement and connector keying are estimates.','am3zzw00010295:1')
box(black,[5.781,6.47,-7.873],[.421,.472,.488],.06)
box(gum,[5.781,6.47,-8.129],[.378,.412,.082],.027)
for(const s of S)line(ivory,[[5.781+.093*s,6.444,-8.173],[5.808+.093*s,6.403,-8.173],[5.766+.093*s,6.358,-8.173]],.011)
box(ivory,[5.781,6.531,-8.176],[.225,.074,.01],.005)
engine('dscPressure','Brake fluid pressure sensor · internal','Internal to the DSC hydraulic unit. Position in the valve block is illustrative. No separate service part is asserted.','am3zzw00010295:5')
cyl(steel,[5.42,6.488,-3.345],.101,.367,'z')
cyl(zinc,[5.42,6.488,-3.479],.137,.077,'z',6)
cyl(black,[5.42,6.488,-3.56],.098,.093,'z')
parts.dscPressure.internalTo='abs'

// Two A26M-R cables share a clip and a grommet at different stations.
// cableRubber belongs to the transmission end, not the dash opening.
cabin('interlockPlug','Clutch starter interlock connector','Top entry on the interlock switch. This is separate from the CPP plug. No pin assignment is inferred.','am3zzw00006225:3')
box(ivory,[4.999,4.313,-6.553],[.148,.212,.166],.029)
box(plastic,[4.999,4.339,-6.474],[.103,.129,.049],.012)
for(const s of S)cyl(steel,[4.999+s*.035,4.402,-6.553],.027,.088,'y')
engine('cableClip','Shift and select cable clip','Shared clip between the A26M-R shift bracket and dash grommet.','am3zzw00005940:1')
box(steel,[2.762,4.367,-3.496],[.59,.061,.184],.023,[.281,.423,0])
for(const s of S){
 const x=2.811+.18*s
 tor(rubber,[x,4.501,-3.527],.088,.036,[-.296,.424,0],34,10)
}
fastener([2.795,4.416,-3.496],'y',.051)
engine('cableBoot','Shift cable bulkhead grommet','Twin cable boots and sealing lip at the lower dash panel. The existing aperture is an estimate.','am3zzw00005940:2')
tor(black,[2.102,3.986,-4.982],.538,.047)
cyl(rubber,[2.102,3.986,-4.993],.524,.075,'z',48)
for(const s of S){
 const x=2.12+.17*s
 rod(gum,[x,4.008,-5.04],[x+.126,4.084,-4.793],.162,28,.106)
 tor(black,[x+.096,4.064,-4.858],.132,.022,[-.296,.424,0])
 fastener([2.102+.422*s,3.986,-4.938],'z',.057)
}
frame('rackScreen','Steering gear insulator','Heat shield above the LHD steering rack. The formed edges and fastener spacing are estimates.','am3uuw00002291:1')
grid(alloy,20,12,(u,v)=>[-1.535+3.572*u,3.299+.177*sin(pi*v)+.026*sin(6*pi*u),-1.992+.158*cos(pi*v)])
for(const x of [-1.352,.06,1.893]){
 cyl(steel,[x,3.381,-1.992],.043,.212)
 fastener([x,3.469,-1.992],'y',.058)
}
engine('ehpasStay','Power steering pump supports','Mounts around the electric pump at the RH front corner. Rubber seats and bends estimated.','am3uuw00006911:5')
for(const x of [-5.36,-4.72]){
 box(steel,[x,3.991,3.289],[.304,.248,.239],.034)
 box(steel,[x,3.985,3.095],[.241,.452,.157],.031)
 cyl(gum,[x,4.023,3.083],.121,.138,'z')
 fastener([x,4.023,2.975],'z',.071)
}
// Upper bridge and separate lower angled foot.
line(steel,[[-5.36,3.98,3.097],[-5.25,3.828,3.122],[-5.041,3.8,3.138],[-4.831,3.828,3.122],[-4.72,3.98,3.097]],.071,24)
box(steel,[-5.041,3.44,3.098],[.403,.658,.12],.034)
box(steel,[-5.041,3.169,3.423],[.403,.131,.729],.041)
cyl(gum,[-5.041,3.245,3.65],.162,.132)
fastener([-5.041,3.067,3.65],'y',.079)
cabin('cabinDoor','Cabin air filter access cover','One access cover for the upper and lower cabin filter elements. LHD service view.','am3zzw00010956:2')
box(plastic,[-2.293,5.502,-8.191],[.511,1.996,.131],.049)
box(gum,[-2.293,5.502,-8.245],[.411,1.86,.107],.049)
for(const d of S){
 box(black,[-2.293+.189*d,5.502,-8.311],[.035,1.8,.061],.014)
 box(black,[-2.293,5.502+.809*d,-8.277],[.381,.081,.106],.021)
}
box(black,[-2.293,5.502,-8.326],[.418,.127,.135],.026)
cabin('cabinScrew','Filter cover screws','Upper and lower cover fasteners at the cabin filter housing.','am3zzw00010956:1')
for(const y of [4.701,6.309]){
 cyl(steel,[-2.293,y,-8.207],.031,.268,'z')
 cyl(alloy,[-2.293,y,-8.337],.063,.043,'z')
 for(const a of [0,pi/2])box(black,[-2.293,y,-8.36],[.08,.012,.006],0,[0,0,a])
}
cabin('ductRivets','Rear heat duct retaining fasteners','Push fasteners at the rear heat duct junctions. Duct sections are still one assembly in this view.','am3uuw00004009:1')
for(const s of S){
 box(black,[1.029*s,3.509,-8.821],[.459,.053,.234],.025)
 cyl(gum,[1.146*s,3.489,-8.821],.051,.206)
 cyl(black,[1.146*s,3.589,-8.821],.096,.048,'y',24)
 cyl(plastic,[1.146*s,3.622,-8.821],.046,.027,'y',20)
}
