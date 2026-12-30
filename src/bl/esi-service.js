// BL 01, 02, 03. Axes used by the rest of the car are LH +X, up +Y,
// front +Z. Dimensions estimated from the existing seats unless cited.
import {S,pi,tau,cos,sin,grid,part,parts,box,ball,cyl,rod,line,tor,mat,steel,alloy,chrome,ivory,rubber,black,seal,plastic} from './kit.js'
import {item} from './esi-item.js'
import './esi-controls.js'

const engine=(id,name,desc,ref)=>item(id,name,desc,'base',ref)
const frame=(id,name,desc,ref)=>item(id,name,desc,'chassis',ref)
const petrol=mat(0xe8e0c3,.08,.47),sieve=mat(0xb5a985,.22,.68),oxide=mat(0x654736,.35,.45)
const hex=(p,a='y',r=.058)=>{
 cyl(steel,p,r*1.24,.026,a,30)
 cyl(alloy,p,r,.083,a,6)
}
// Turn a hollow section. In particular no solid plug inside the bearing.
function race(m,x,ri,ro,w,y=3.015,z=-1.27){
 const p=(u,d,r)=>[x+d*w/2,y+r*cos(tau*u),z+r*sin(tau*u)]
 for(const s of S)grid(m,48,1,(u,v)=>p(u,s,ri+(ro-ri)*v),s===1)
 for(const r of [ri,ro])grid(m,48,1,(u,v)=>p(u,2*v-1,r),r===ri)
}
part('rearSeal')
race(steel,1.261,.381,.5,.068,3.39,.83)
const flange=[-2.357,-1.43,-.63,.23,1.44,2.357].map(a=>[1.261,3.39+.497*cos(a),.83+.533*sin(a)])
for(const p of flange)cyl(steel,p,.104,.066,'x')
engine('sealBolts','Rear seal carrier bolts','Carrier ears and six fasteners around the crankshaft flange. The bolt circle is approximate.','am3uuw00002276:1')
for(const [x,y,z] of flange){
 cyl(steel,[x-.028,y,z],.032,.21,'x')
 hex([x+.057,y,z],'x')
}
part('ocv')
box(steel,[-3.435,6.555,.982],[.343,.052,.154],.024)
engine('ocvBolt','Oil control valve fixing bolt','Fastens the OCV ear at the intake camshaft. Cover removed in the service view.','am3uuw00006061:1')
cyl(steel,[-3.321,6.496,.961],.031,.236)
hex([-3.321,6.606,.961])
engine('dipSeal','Dipstick tube O-ring','Lower seat of the gauge tube beside the oil pan. Section and installed compression are estimated.','am3uuw00006077:2')
tor(oxide,[-2.426,2.89,2.484],.071,.015,[-.985,.058,.05],40,10)
engine('pumpOSeal','Water pump O-ring','Between the water pump flange and the cylinder block.','am6xuw00002303:3')
tor(oxide,[-3.349,4.236,2.195],.445,.023,'x',56,12)
engine('thermoSeal','Thermostat housing gasket','Moulded sealing loop on the block side of the housing. Profile estimated.','am6xuw00002305:4')
line(seal,[[.106,.308],[.27,.209],[.266,-.102],[.136,-.3],[-.124,-.3],[-.278,-.12],[-.251,.181],[-.095,.31]].map(([x,y])=>[-3.19+x,5.26+y,2.294]),.027,58,true,12)

for(let i=0;i<4;i++){
 const x=-2.54+i*1.041
 engine('injSeat'+(i+1),'Injector retaining fork · No. '+(i+1),'Forked bracket at the direct injector. All four share position 3.','am3zzw00016446:3')
 // Approach the body of the inclined injector from the side so the
 // retaining bolt centres on its own lug, clear of the injector.
 for(const s of S){
  box(steel,[x-.093,5.702+.108*s,2.605-.079*s],[.414,.069,.093],.024,[-.645,0,0])
  box(alloy,[x+.101,5.702+.108*s,2.605-.079*s],[.071,.094,.093],.022,[-.645,0,0])
 }
 box(steel,[x-.283,5.702,2.605],[.177,.369,.092],.039,[-.645,0,0])
 cyl(steel,[x-.283,5.702,2.6],.041,.249,'z',18)
 hex([x-.283,5.702,2.701],'z')
}
// ESI 12073. The opaque cylinder previously hid the entire module.
// Preserve the lid and connections, separate the insert, filter, regulator,
// foot screen and float mechanism and leave a window into the basket.
const X=-3.449,Z=-21.049
part('fuelpump')
// Sealing neck reaches the tank O-ring and the underside of the lid.
grid(petrol,52,1,(u,v)=>[X+(.825-.143*v)*cos(tau*u),4.072+.453*v,Z+(.825-.143*v)*sin(tau*u)])
cyl(chrome,[X,3.8162,Z],.226,.66,'y',36)
for(const y of [3.4955,4.0957])cyl(steel,[X,y,Z],.236,.074,'y',36)
cyl(plastic,[X,4.162,Z],.218,.153)
cyl(black,[X,3.4627,Z],.119,.122)
line(black,[[X,4.1511,Z],[X,4.246,Z],[X-.142,4.364,Z],[X-.142,4.518,Z]],.058,18)
frame('pumpPressureFilter','Fuel module · high-pressure filter','Annular delivery filter and open basket around the in-tank insert. Cutaway for inspection.','am3zzw00012073:1')
const around=(t,r,y)=>[X+r*cos(t*tau),y,Z+r*sin(t*tau)]
for(const y of [3.3873,4.2239,4.467])tor(petrol,[X,y,Z],y===4.467?.791:.635,.052,'y',52)
for(const t of [.03,.255,.465,.65,.872]){
 rod(petrol,around(t,.634,3.3822),around(t,.634,4.2226),.042)
 rod(steel,around(t,.634,4.2226),around(t,.648,4.535),.027)
}
for(const y of [3.5271,4.0912]){
 grid(petrol,64,1,(u,v)=>around(.34+.63*u,.226+v*.395,y))
}
for(let i=0;i<63;i++){
 const a=.34+i*.01
 for(const d of S)grid(sieve,1,1,(u,v)=>around(a+.005+d*u*.005,.618-u*.083,3.5271+v*.5641))
}
for(const y of [3.5271,4.0912])line(petrol,Array.from({length:51},(_,i)=>around(.34+.63*i/50,.618,y)),.032,70)
frame('pumpRegulator','Fuel module · pressure regulator','Low-side pressure regulator in the tank module. The rail pressure sensor is a separate device.','am3zzw00012073:2')
for(const [y,r,h,m] of [[3.4279,.098,.132,petrol],[3.5142,.144,.151,alloy],[3.5863,.109,.082,steel],[3.6378,.076,.11,petrol]])cyl(m,[X-.344,y,Z+.22],r,h)
for(const y of [3.4878,3.5741])tor(black,[X-.344,y,Z+.22],.133,.016,'y')
frame('pumpStrainer','Fuel module · suction filter','Pickup strainer below the electric pump and regulator. Mesh is schematic.','am3zzw00012073:3')
box(petrol,[X,3.3886,Z],[1.125,.101,.865],.05)
box(sieve,[X+.064,3.3493,Z],[.947,.049,.697],.023)
for(let i=-5;i<=5;i++)box(petrol,[X+.064+.079*i,3.3313,Z],[.017,.024,.621],.006)
for(const s of S)box(petrol,[X+.064,3.3313,Z+.187*s],[.891,.021,.023],.007)
cyl(ivory,[X,3.4221,Z],.162,.047)
frame('pumpSender','Fuel level sender and float','Side-mounted gauge sender. Arm shown at one representative level. Its travel and calibration are unverified.','am3zzw00012073:5')
box(petrol,[X-.678,3.7743,Z+.127],[.157,.54,.399],.044)
cyl(steel,[X-.772,3.7924,Z+.096],.123,.146,'x')
cyl(plastic,[X-.839,3.7924,Z+.096],.085,.092,'x')
line(steel,[[X-.861,3.793,Z+.096],[X-.981,3.793,Z+.096],[X-1.629,3.5644,Z+.662],[X-1.765,3.5644,Z+.662]],.019,20)
box(black,[X-1.829,3.565,Z+.661],[.242,.277,.516],.104)
frame('canisterMount','Charcoal canister bracket','Folded lower bracket with two rivets below the charcoal canister. Mounting holes are illustrative.','am3zzw00012221:4')
box(steel,[3.556,3.7,-24.066],[.855,.063,.362],.021)
box(steel,[3.944,3.823,-24.074],[.058,.299,.362],.019)
for(const s of S)hex([3.328,3.665,-24.06+s*.102],'y',.043)
engine('purgeStay','Purge solenoid bracket','Bent tab under the purge solenoid. Hose No. 2 leads to the purge check valve.','am3zzw00012147:5')
box(alloy,[1.649,6.503,2.201],[.348,.042,.215],.017)
box(alloy,[1.507,6.386,2.201],[.063,.259,.215],.017)
hex([1.581,6.549,2.201],'y',.048)
engine('pcvSeparator','Oil separator','Block-side baffle and seat behind the intake runners. Internal passages are not drawn.','am3zzw00012149:2')
box(steel,[-.794,3.966,2.55],[.913,.35,.111],.052)
box(plastic,[-.793,3.943,2.616],[.833,.291,.14],.066)
for(const a of S)for(const b of S)hex([-.794+.393*a,3.966+.119*b,2.613],'z',.042)
for(let j=0;j<2;j++)box(black,[-.689,3.889+.107*j,2.694],[.399,.044,.045],.017)
cyl(black,[-1.157,4.122,2.675],.166,.158,'y')
engine('pcvRing','PCV valve retainer','Retaining collar over the vertical separator socket. The valve elbow leads to the intake hose.','am3zzw00012149:3')
tor(steel,[-1.157,4.249,2.706],.142,.024,'y')
for(const s of S)box(alloy,[-1.157+.129*s,4.209,2.706],[.042,.109,.082],.011)

// BL 03-13. The removal and installation views show opposite operations
// on one assembly. Use the same parts, including two different seal lips.
part('shaftFR')
race(steel,-2.725,.151,.224,.261)
frame('jointClip','Intermediate shaft clip · RH','Opening upwards. Mazda am3uuw00006183 gives a maximum fitted OD of 31.2 mm. The gap and section profile are estimates.',['am3zzw00011421:7','am3uuw00008416:10'])
const clip=(u,v,r=.009)=>{
 const a=pi*(.125+1.75*u),R=.147+r*cos(tau*v)
 return [-2.764+r*sin(tau*v),3.015+R*cos(a),-1.27+R*sin(a)]
}
grid(chrome,70,12,clip)
for(const end of [0,1])grid(chrome,12,1,(u,v)=>clip(end,u,.009*v))
const ref=(a,b)=>['am3zzw00008299:'+a,'am3uuw00005947:'+b]
engine('jointBearing','Intermediate shaft support bearing','Between the RH and LH dust seals. Race section and ball count are illustrative.',ref(2,3))
const seat=-2.097
race(chrome,seat,.177,.216,.217)
race(steel,seat,.292,.33,.217)
for(let j=0;j<15;j++){
 const a=j*tau/15
 ball(alloy,[seat,3.015+.254*cos(a),-1.27+.254*sin(a)],[.0386,.0386,.0386],undefined,16)
}
tor(oxide,[seat+.026,3.015,-1.27],.252,.015,'x')
for(const s of S){
 const x=seat+s*.148
 engine('jointDust'+(s>0?'L':'R'),'Intermediate shaft dust seal · '+(s>0?'LH':'RH'),'Lip faces the bearing. The service drawing distinguishes the two sides.',s>0?ref(3,4):ref(5,2))
 race(seal,x,.176,.331,.066)
 tor(black,[x+s*.032,3.015,-1.27],.302,.023,'x')
 tor(oxide,[x+s*.029,3.015,-1.27],.203,.021,'x')
}
engine('jointCarrier','Intermediate shaft support bracket','Carrier around the bearing and its seals with two mounting bosses at the engine block. Position estimated.',ref(6,1))
race(alloy,seat,.329,.348,.368)
for(const [x,h] of [[-2.789,3.724],[-2.003,3.917]]){
 cyl(alloy,[x,h,-.943],.099,.309,'z')
 hex([x,h,-1.112],'z',.072)
}
const web=[[-2.21,3.225,-1.044],[-2.532,3.339,-.962],[-2.789,3.724,-.973],[-2.606,4.016,-.927],[-2.381,4.066,-.947],[-2.003,3.917,-.951],[-1.971,3.325,-1.14]]
line(alloy,web,.079,42,false,14)
for(const j of [1,4,5])rod(steel,web[j],web[j+1],.049)
for(const s of S){
 const code=s>0?'FL':'FR'
 frame('shaftLock'+code,'Drive shaft locknut · '+code,'Staked locknut at the hub. The thread and staking depth are schematic.','am3uuw00008416:2')
 race(steel,s*8.043,.126,.249,.034,3.19,0)
 cyl(alloy,[s*8.102,3.19,0],.198,.111,'x',6)
 tor(steel,[s*8.161,3.19,0],.153,.023,'x')
 box(steel,[s*8.168,3.342,0],[.037,.051,.067],.009)
 frame('damper'+code,'Stabilizer link dynamic damper · '+code,'Weight and isolator at the upper link attachment on the front strut. The joint shaft procedure shows the RH side only.',s<0?['am3zzw00011421:4','am3uuw00008416:5']:'am3uuw00008416:5')
 box(steel,[6.021*s,4.077,-.042],[.135,.194,.331],.029)
 cyl(rubber,[6.04*s,4.077,-.217],.093,.111,'z')
 box(steel,[6.04*s,4.077,-.345],[.181,.211,.179],.027)
 hex([6.04*s,4.077,-.447],'z')
}
frame('cradleOption','Additional front crossmember bracket · option','Only where equipped. The optional bracket is separate from the two main supports at position 7. Fitment is unknown for this vehicle.','am3zzw00010887:13')
parts.cradleOption.alternative=true
// 02-13, am3zzw00010887 #13. The ears fold down beside the
// channel under the rail. The two steering lines run above the rail.
// The sheet profile and hole spacing are estimated.
box(steel,[-4.079,2.048,-.533],[.677,.044,1.094],.02)
for(const s of S){
 const x=-4.079+s*.308
 box(steel,[x,1.973,-.533],[.048,.176,1.094],.023)
 cyl(steel,[x,1.94,-.021],.069,.048,'x')
 for(const z of [-.921,-.217])box(steel,[x-s*.025,2.007,z],[.056,.093,.115],.016,[0,0,s*.52])
}
for(const z of [-.926,-.549]){
 cyl(steel,[-4.079,2.083,z],.042,.185)
 cyl(steel,[-4.079,2.017,z],.096,.022)
 hex([-4.079,1.976,z],'y',.067)
}
