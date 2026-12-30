// BL MZR 2.3 DISI Turbo. ESI gives assembly order and connectivity.
// The pulley centres, casting sections, cable routing, running gaps
// and fastener locations are estimates in 100 mm units.
import {S,tau,pi,sin,cos,mix,mat,part,parts,box,cyl,rod,tor,line,grid,alloy,steel,seal,chrome,plastic,black,rubber} from './kit.js'
import {item,assembly} from './esi-item.js'
import {circuits} from './wiring.js'
import {pdf} from './bodybook.js'

const copper=mat(0xc67946,.73,.36), winding=mat(0x974727,.62,.41)
const cast=mat(0x92989e,.57,.49), anodised=mat(0x363a41,.55,.44)
const circle=(n,f)=>{for(let i=0;i<n;i++)f(tau*i/n,i)}
const axis=(y,z)=>(x,r=0,a=0)=>[x,y+r*cos(a),z+r*sin(a)]
// Hollow sleeves and sectors. Housing windows and shaft bores are actual
// openings so that hiding a casting reveals its own mechanism.
function sleeve(m,[x,y,z],ri,ro,h,a=0,span=tau,n=32){
 const p=(t,r,d)=>[x+d*h,y+r*cos(a+t*span),z+r*sin(a+t*span)]
 for(const s of S){
  grid(m,n,1,(u,v)=>p(u,mix(ri,ro,v),s/2),s>0)
  grid(m,n,1,(u,v)=>p(u,s>0?ro:ri,v-.5),s<0)
  if(span<tau)grid(m,1,1,(u,v)=>p(s>0?1:0,mix(ri,ro,u),v-.5),s>0)
 }
}
function gear(p,ri,r,width,teeth,tooth,phase=0,internal=false){
 const height=(internal?-1:1)*tooth
 sleeve(steel,p,Math.min(ri,r),Math.max(ri,r),width)
 circle(teeth,t=>{
  const a=t+phase
  box(alloy,[p[0],p[1]+(r+height*.43)*cos(a),p[2]+(r+height*.43)*sin(a)],
   [width,Math.abs(height),r*pi*.81/teeth],0,[a,0,0])
 })
}

const g=axis(3.879,-1.221)
const gen=(n,id,title,note)=>item('genBL'+id,'Generator · '+title,note,'base','am3uuw00006094:'+n)
gen(4,'Rotor','Claw-pole rotor','Interleaved poles around the field winding with shaft and two slip rings. Pole geometry and running gaps are illustrative.')
cyl(steel,g(-3.475),.058,.66,'x')
cyl(winding,g(-3.466),.202,.184,'x',32)
for(const s of S){
 cyl(steel,g(-3.466+s*.104),.202,.03,'x',32)
 tor(copper,g(-3.466+s*.039),.202,.012,'x')
 circle(6,t=>{
  const a=t+(s>0?pi/6:0)
  const tooth=(u,v,r)=>g(-3.466+s*(v*.208-.094),r,a+(u-.5)*(.14+.49*v))
  for(const r of [.222,.268])grid(cast,6,2,(u,v)=>tooth(u,v,r))
  for(const l of [0,1]){
   grid(cast,1,2,(u,v)=>tooth(l,v,.222+.046*u))
   grid(cast,6,1,(u,v)=>tooth(u,l,(l?.181:.222)+(l?.087:.046)*v))
  }
 })
 cyl(copper,g(-3.239+s*.033),.078,.049,'x')
}
gen(5,'Bearing','Front bearing','Inner race on the rotor shaft, outer race in the drive-end frame. Ball count and seal profile are illustrative.')
sleeve(steel,g(-3.719),.057,.087,.081)
sleeve(cast,g(-3.719),.124,.146,.084)
tor(chrome,g(-3.719),.105,.02,'x')
sleeve(seal,g(-3.755),.083,.128,.009)
gen(6,'Front','Front cover','Vented drive-end casting with bearing boss and axial case bolts. The mount follows the scene pulley. Its exhaust-side position follows EWD 0117-1. Exact position is unresolved.')
// The stay is integral to the housing, so it must leave with the cover.
// Its lower boss seats on the drive-end rim, not on the rotating pulley.
rod(cast,[-3.724,4.019,-.801],[-3.64,4.657,-.375],.06)
cyl(steel,[-3.64,4.657,-.375],.062,.191,'x',6)
sleeve(cast,g(-3.718),.144,.198,.109)
sleeve(cast,g(-3.739),.36,.435,.052)
sleeve(alloy,g(-3.581),.35,.439,.038)
circle(16,t=>{
 sleeve(cast,g(-3.74),.19,.367,.04,t,.136,3)
 sleeve(cast,g(-3.659),.389,.429,.142,t,.148,3)
})
circle(3,t=>{
 const a=t-.554
 cyl(cast,g(-3.658,.437,a),.066,.213,'x',16)
 cyl(steel,g(-3.754,.437,a),.041,.056,'x',6)
 cyl(chrome,g(-3.46,.446,a),.019,.532,'x',10)
})
gen(7,'HeatShield','Heat insulator','Separate rear heat shield with an open sector for the wiring and a raised return. Shape inferred from the exploded view.')
sleeve(anodised,g(-3.029),.405,.433,.127,1.31,4.21)
sleeve(anodised,g(-2.984),.181,.419,.024,1.31,4.21)
for(const a of [1.57,5.27])cyl(steel,g(-3.035,.338,a),.038,.164,'x',6)
gen(8,'Stator','Stator coil','Laminated stationary ring with copper end turns around the rotor. Slot count and wire section are illustrative.')
sleeve(steel,g(-3.47),.289,.419,.196)
for(let i=0;i<6;i++)sleeve(anodised,g(-3.555+.034*i),.416,.424,.012)
circle(24,t=>{
 for(const s of S){
  const x=-3.47+s*.095
  line(winding,[g(x,.324,t),g(x+s*.041,.321,t+.041),g(x+s*.044,.323,t+.17),g(x,.324,t+.22)],.021,7)
 }
})
gen(9,'Rectifier','Rectifier','Arc-shaped rear heat sink with diode stations and the insulated output stud. The diode package and leads are estimated.')
sleeve(alloy,g(-3.222),.174,.347,.047,.52,5.11)
for(const a of [.89,1.69,2.49,3.29,4.09,4.89]){
 cyl(black,g(-3.19,.259,a),.047,.033,'x',14)
 cyl(copper,g(-3.163,.259,a),.026,.029,'x',12)
}
for(let i=0;i<16;i++)sleeve(cast,g(-3.173),.309,.35,.065,.59+.306*i,.065,2)
const stud=g(-3.061,.262,.89)
cyl(seal,stud,.081,.217,'x')
cyl(copper,g(-2.95,.262,.89),.037,.173,'x')
gen(10,'Regulator','Voltage regulator','Rear brush module and connector on the slip-ring side. 0117-101B uses the control plug, separate from the B cable.')
box(black,g(-3.22,.154),[.184,.158,.164],.023)
box(plastic,g(-3.17,.261),[.158,.106,.209],.022)
for(const s of S)box(steel,[-3.239+s*.033,3.967,-1.221],[.04,.034,.055])
gen(11,'Rear','Rear cover','Slotted rear casting with open regulator and B terminal areas. Bosses and case fasteners are schematic.')
sleeve(cast,g(-3.359),.35,.438,.039)
sleeve(cast,g(-3.106),.353,.43,.047)
sleeve(cast,g(-3.112),.056,.133,.063)
circle(16,(t,i)=>{
 sleeve(cast,g(-3.23),.391,.431,.236,t,.148,3)
 if(i>2&&i<15)sleeve(cast,g(-3.106),.126,.371,.04,t,.136,3)
})
circle(3,t=>cyl(cast,g(-3.232,.437,t-.554),.064,.272,'x',16))
assembly('am3uuw00006094:1',['alternator','genBLRotor','genBLBearing','genBLFront'])
assembly('am3uuw00006094:2',['genBLHeatShield','genBLStator','genBLRectifier','genBLRegulator','genBLRear'])

item('genBLDuct','Generator cooling duct','Open channel feeding the rear cover. ESI 01-17 shows a separate duct and heat insulator. The angle follows the provisional accessory layout.','base','am3uuw00006092:1')
for(const s of S){
 box(plastic,[-2.943,4.135,-1.483+s*.148],[.21,.864,.026],.008,[0,0,-.2])
 rod(steel,[-3.101,3.806,-1.483+s*.148],[-3.006,3.842,-1.483+s*.148],.03)
}
box(black,[-2.851,4.155,-1.483],[.032,.866,.301],.011,[0,0,-.2])
box(plastic,[-2.956,4.134,-1.483],[.168,.83,.02],.007,[0,0,-.2])
box(plastic,[-2.957,3.736,-1.483],[.226,.027,.317],.01)
item('genBLBracket','Generator wiring bracket','Folded support by the rear housing with a clip for the B cable. Location estimated from 01-17.','base','am3uuw00006092:2')
box(steel,[-2.989,4.19,-1.017],[.25,.044,.13],.011)
box(cast,[-2.842,4.164,-1.017],[.137,.069,.126],.008)
cyl(alloy,[-3.094,4.19,-1.017],.043,.076,'y',6)
tor(seal,[-2.79,4.062,-1.03],.067,.021,'x',24)


// ESI am3zzw00015598. The drive points towards the flywheel (smaller x).
// Keep the demonstrated pinion retracted. The simplified bellhousing in
// this scene cannot validate travel into mesh or a ring gear backlash.
const st=axis(5.006,2.524), sol=axis(5.463,2.524)
const motor=(n,id,title,note)=>item('startBL'+id,'Starter · '+title,note,'base','am3zzw00015598:'+n)
part('starterMotor')
parts.starterMotor.does='Magnetic switch on the starter assembly. The S plug is separate from the battery-fed B terminal. Pinion engagement is not simulated.'
cyl(anodised,sol(2.311),.153,.55,'x',36)
cyl(seal,sol(2.603),.141,.106,'x')
cyl(cast,sol(2.045),.167,.056,'x')
cyl(steel,sol(1.988),.06,.148,'x')
for(const s of S){
 cyl(copper,sol(2.693,s*.074),.036,.125,'x')
 cyl(alloy,sol(2.677,s*.074),.053,.04,'x',6)
}
box(black,[2.222,5.566,2.594],[.169,.137,.128],.026)
motor(2,'Shims','Adjustment washers','Two mounting shims on the solenoid flange, as drawn. Fitted quantity and thickness depend on the starter.')
for(const x of [1.992,2.009]){
 sleeve(alloy,sol(x),.089,.178,.016)
 for(const s of S)cyl(steel,sol(x,.154,s*pi/2),.023,.071,'x',6)
}
motor(3,'Rear','Rear housing','Commutator-end cover with armature bushing and long tie bolts along the yoke. Bolt spacing is illustrative.')
sleeve(cast,st(3.071),.045,.294,.059)
sleeve(steel,st(3.111),.043,.103,.052)
cyl(alloy,st(3.137),.096,.017,'x')
for(const a of [-1.33,pi-1.33]){
 cyl(steel,st(2.677,.293,a),.018,.892,'x',10)
 cyl(alloy,st(3.088,.293,a),.039,.056,'x',6)
}
motor(4,'Brushes','Brushes and holder','Carbon brushes surround the commutator. The flexible lead returns to the lower stud of the magnetic switch.')
sleeve(anodised,st(3.016),.134,.24,.054)
circle(4,t=>{
 box(black,st(2.976,.151,t),[.09,.082,.076],.005,[t,0,0])
 box(copper,st(2.986,.211,t),[.078,.054,.087],.004,[t,0,0])
})
line(seal,[st(2.98,.197),st(2.983,.322),st(2.893,.375),sol(2.757,-.074),sol(2.71,-.074)],.035,16)
motor(5,'Armature','Armature','Shaft, wound core, segmented commutator and sun gear on one axis. Slot and tooth counts are estimated.')
cyl(steel,st(2.638),.044,.982,'x')
gear(st(2.197),.043,.053,.104,9,.014)
cyl(anodised,st(2.619),.202,.421,'x',32)
circle(16,t=>{
 box(cast,st(2.619,.204,t),[.422,.035,.052],0,[t,0,0])
 sleeve(copper,st(2.963),.042,.112,.134,t,.345,3)
 for(const s of S){
  const x=2.619+s*.209
  line(winding,[st(x,.169,t),st(x+s*.047,.138,t+.08),st(x+s*.053,.116,t+.23),st(x,.098,t+.39)],.021,7)
 }
})
motor(6,'Yoke','Yoke','Hollow steel shell around the armature with curved internal magnet segments. Radial clearance is illustrative.')
sleeve(anodised,st(2.671),.268,.292,.751)
circle(4,t=>sleeve(steel,st(2.617),.234,.267,.558,t+.08,1.41,14))
for(const x of [2.326,3.015])tor(steel,st(x),.29,.008,'x')
// Illustrative 9:9:27 set. Equal spacing requires the sun and ring
// tooth counts to sum to a multiple of three. Stagger the internal teeth.
motor(7,'Planets','Planetary gears','Three gears on the carrier pins between the armature sun gear and the internal gear. Tooth profiles are schematic.')
circle(3,t=>gear(st(2.198,.121,t),.025,.051,.104,9,.013))
motor(8,'Front','Drive-end cover','Open nose casting, fork pivot and mounting foot. Frame attachment and distance to the flywheel are illustrative.')
sleeve(cast,st(2.246),.231,.294,.106)
sleeve(cast,st(2.078),.234,.287,.259,.343,tau-.686)
sleeve(cast,st(1.957),.19,.283,.045,.33,tau-.66)
sleeve(cast,st(1.786),.171,.206,.34,-1.198,2.697)
sleeve(alloy,st(1.619),.057,.203,.043)
for(const a of [-.95,.97]){
 rod(cast,st(1.619,.2,a),st(1.97,.278,a),.023)
 cyl(alloy,st(2.111,.297,a),.046,.333,'x',12)
}
for(const s of S)box(cast,[1.974,5.353,2.524+s*.13],[.096,.289,.067],.018)
rod(cast,[1.918,4.823,2.364],[1.896,4.796,1.692],.063)
cyl(steel,[1.902,4.797,1.717],.048,.174,'x',6)
motor(9,'Lever','Shift lever','Pivoted fork connects the solenoid plunger to the collar on the pinion. Shown at rest.')
rod(steel,sol(1.932),st(1.959,.238),.027)
cyl(cast,st(1.95,.315),.033,.304,'z')
for(const s of S){
 line(alloy,[st(1.959,.238),st(1.928,.197,s*.511),st(1.898,.158,s*1.17),st(1.896,.14,s*1.585)],.022,14)
 cyl(steel,st(1.896,.137,s*pi/2),.027,.048,'z')
}
motor(10,'Pinion','Drive pinion','Retracted pinion with roller-clutch barrel, stop collar and fork groove. No mesh or backlash claim.')
gear(st(1.749),.058,.124,.117,10,.025)
sleeve(alloy,st(1.673),.056,.089,.031)
sleeve(steel,st(1.837),.055,.159,.072)
sleeve(anodised,st(1.9),.056,.119,.071)
sleeve(cast,st(1.961),.056,.158,.075)
motor(11,'Internal','Internal gear','Inward-facing teeth around the planetary stage with a separate retaining lip. Pitch and clearance are illustrative.')
gear(st(2.195),.235,.19,.125,27,.016,pi/27,true)
sleeve(cast,st(2.272),.057,.235,.036)
tor(steel,st(2.134),.215,.012,'x')
motor(12,'Shaft','Gear shaft','Planet carrier and output shaft through the overrunning drive. Splines and bearing fits are schematic.')
cyl(steel,st(1.859),.057,.551,'x')
cyl(cast,st(2.098),.198,.067,'x',30)
circle(3,t=>cyl(chrome,st(2.185,.121,t),.025,.131,'x',12))
circle(8,t=>box(steel,st(2.031,.058,t),[.078,.018,.023],0,[t,0,0]))


// EWD 0117-1, pp. 62–63, and 0119-2a, pp. 70–71, DISI insets.
// Both B leads terminate at F-04, not at a PCM pin or the S relay.
// Map to two seats on the same main-fuse output bus in the battery group.
part('battery')
box(copper,[4.063,6.773,.55],[.348,.097,.039],.012)
for(const x of [3.923,4.202])cyl(steel,[x,6.771,.606],.041,.123,'z',12)
function powerLead(id,name,note,ref,pts){
 item(id,name,note,'base',ref)
 const charging=id==='genBLOutput',host=charging?'genBLRectifier':'starterMotor'
 parts[id].ends=[host,'battery']
 parts[id].colors=['emW']
 parts[id].manual=pdf(charging?87:95)
 circuits[charging?'alternator':'sys2'].legs.push({
  name:charging?'Charging · 0117-1':'Starting · 0119-2a',
  path:[{node:'battery',note:'F-04 · STARTER 350 A'},id,{node:host,note:charging?'0117-101A · B':'0119-201A · B'}]
 })
 const [x,y,z]=pts.at(-1)
 line(seal,pts,.049,pts.length*6,false,10)
 tor(copper,pts[0],.052,.023,'x',24)
 tor(copper,[x,6.771,z],.056,.024,'z',24)
 rod(copper,[x,6.74,z],[x,y,z],.038)
 cyl(alloy,[x,6.771,z+.034],.064,.043,'z',6)
 for(const i of [1,pts.length-2])rod(rubber,pts[i],pts[i].map((a,j)=>mix(a,pts[i+1][j],.375)),.061,14)
}
powerLead('genBLOutput','Generator terminal B cable','0117-101A to F-04, STARTER 350 A on the 2.3 DISI Turbo diagram. Estimated routing to the modelled battery fuse bus.','am3uuw00006092:3',[
 g(-2.925,.262,.89),[-2.79,4.062,-1.03],[-2.371,4.204,-1.031],[-1.409,4.358,-1.023],[-.073,4.342,-1.004],[.742,4.379,-.982],
 [1.162,5.276,-.93],[1.283,5.276,-.93],[1.525,5.155,-.93],[1.767,5.155,-.809],[1.888,5.397,-.446],[2.009,5.76,-.083],
 [2.251,5.76,.159],[2.372,5.76,.522],[2.493,6.123,.885],[2.493,6.728,.885],[2.735,6.849,.885],[3.098,6.849,.885],[3.461,6.728,.764],[3.703,6.607,.643],[3.923,6.645,.593]])
cyl(alloy,g(-2.871,.262,.89),.064,.046,'x',6)
powerLead('startBLFeed','Starter terminal B cable','0119-201A to F-04, STARTER 350 A on the 2.3 DISI Turbo MTX diagram. Estimated routing. The S connector has its own lead.','am3uuw00006108:3',[
 sol(2.727,.074),[2.778,5.532,2.727],[2.809,5.73,2.791],[2.935,5.793,2.665],[3.098,5.78,2.67],[3.276,5.733,2.728],[3.439,5.793,2.602],[3.502,5.919,2.161],
 [3.609,6.052,1.641],[4.044,6.487,1.206],[4.156,6.611,.866],[4.202,6.645,.593]])
box(black,sol(2.768,.074),[.127,.168,.165],.036)
item('startBLBracket','Starter harness and bracket','Bent support with clip, two eyelets and loom sleeve near the starter. ESI does not give bend radii or ground pin IDs for this drawing.','base','am3uuw00006108:1')
box(cast,[2.694,5.781,2.815],[.409,.028,.144],.009)
box(cast,[2.525,5.606,2.766],[.074,.363,.05],.009)
for(const s of S){
 cyl(steel,[2.525,5.56+s*.064,2.711],.042,.149,'z',6)
 tor(copper,[2.525,5.56+s*.064,2.808],.046,.013,'z',18)
}
tor(seal,[2.809,5.73,2.791],.071,.024,'y',22)
box(anodised,[2.716,5.751,2.786],[.122,.046,.13],.012)

// PCM and battery tray. The break-off fasteners are an alternative to
// the hook-only installation, never a pair of battery clamp tie rods.
item('pcmBLGuard1','PCM cover No. 1','Upper connector guard with side returns and hooks. Set bolts are optional. Guard dimensions and latch shapes are estimated.','base','am3zzw00012318:8')
box(plastic,[3.109,7.827,-.865],[.331,.082,2.417],.033)
box(black,[3.27,7.709,-.865],[.021,.181,2.375],.015)
for(const s of S){
 const z=-.865+s*1.188
 box(plastic,[3.152,7.509,z],[.222,.638,.055],.019)
 box(black,[3.024,7.198,z],[.103,.143,.085],.014)
 box(black,[3.031,7.149,z],[.133,.046,.115],.013)
}
for(const z of [-1.84,-.865,.11])cyl(black,[3.138,7.829,z],.081,.114)
item('pcmBLBolts','PCM cover set bolts · if equipped','The with-set-bolt inset shows three single-use break-off fasteners on the PCM guard. Hidden by default. Select to inspect this unconfirmed fitment.','base','am3zzw00012318:7')
for(const z of [-1.84,-.865,.11]){
 cyl(steel,[3.138,7.824,z],.033,.131)
 cyl(alloy,[3.138,7.893,z],.059,.025,'y',18)
 cyl(steel,[3.138,7.909,z],.024,.008)
}
parts.pcmBLBolts.spare=true
item('pcmBLGuard2','PCM cover No. 2 · non-UK','Outer controller shield with side returns and receiver tabs. Reconstructed from the non-UK view of 01-40.','base','am3zzw00011789:1')
box(plastic,[3.064,6.378,-1.418],[.054,1.637,1.37],.025)
for(const h of [5.835,6.958])box(plastic,[3.064,h,-.361],[.055,.45,.749],.021)
box(plastic,[3.192,6.379,-.369],[.052,.768,.728],.013)
for(const h of [6.036,6.749])box(plastic,[3.128,h,-.372],[.167,.041,.724],.013)
for(const s of S){
 box(black,[3.217,6.417,-1.05+s*1.036],[.124,1.703,.05],.021)
 box(black,[3.044,7.119,-.865+s*1.181],[.108,.152,.128],.022)
 box(plastic,[3.054,7.116,-1.072+s*1.072],[.073,.085,s>0?.598:.203],.022)
 for(const y of [5.788,6.943])cyl(steel,[3.052,y,-1.05+s*.945],.047,.115,'x',6)
}
item('pcmBLMount','PCM mounting bracket · non-UK','Tray-side mounting rail and lower shelf with fastener ears. Non-UK controller arrangement, estimated mounting dimensions.','base','am3zzw00011789:3')
box(cast,[3.213,5.543,-1.045],[.354,.073,2.151],.024)
for(const s of S){
 const z=-1.05+s*.998
 box(steel,[3.296,6.354,z],[.097,1.413,.069],.015)
 box(cast,[3.352,5.627,z],[.174,.158,.135],.023)
 cyl(steel,[3.391,5.61,z],.046,.182,'y',6)
}
item('pcmBLLoom','PCM wiring harness bracket','Tray-side support and clip near the PCM connector tails. Harness sweep and clamp offset are illustrative.','base','am3zzw00012318:10')
box(cast,[3.126,6.97,.152],[.409,.066,.234],.012)
box(cast,[3.285,6.853,.15],[.062,.278,.241],.018)
cyl(steel,[3.273,6.831,.147],.052,.171,'x',6)
tor(seal,[2.89,7.085,.151],.137,.027,'z')
box(anodised,[2.952,6.973,.153],[.162,.056,.156],.017)
